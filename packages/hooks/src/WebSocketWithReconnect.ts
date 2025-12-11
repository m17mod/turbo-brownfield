interface Options {
  /** Reconnect interval in milliseconds. @default 1500 */
  retriesInterval?: number;
  /** The maximum number of retries. @default 200 */
  maxRetries?: number;
  /** Timeout in milliseconds for initial connect. @default 5000 */
  connectTimeout?: number;
  /** Error handler. @default: throws */
  onError?: (error: Error) => void;
  /** Called when a reconnect occurs. @default: noop */
  onReconnect?: (reason: string) => void;
}

interface InternalEventListeners {
  [eventName: string]: undefined | Set<(event: any) => void>;
}

export class WebSocketWithReconnect {
  private readonly retriesInterval: number;
  private readonly maxRetries: number;
  private readonly connectTimeout: number;
  private readonly onError: (error: Error) => void;
  private readonly onReconnect: (reason: string) => void;

  private ws: WebSocket | null = null;
  private retries = 0;
  private connectTimeoutHandle: ReturnType<typeof setTimeout> | null = null;
  private isClosed = false;
  private sendQueue: (string | ArrayBufferView | Blob | ArrayBufferLike)[] = [];
  private eventListeners: InternalEventListeners;

  constructor(
      public readonly url: string,
      public readonly protocols?: string | string[],
      options?: Options
  ) {
    this.retriesInterval = options?.retriesInterval ?? 1500;
    this.maxRetries = options?.maxRetries ?? 200;
    this.connectTimeout = options?.connectTimeout ?? 5000;
    this.onError = options?.onError ?? ((error) => { throw error; });
    this.onReconnect = options?.onReconnect ?? (() => {});
    this.eventListeners = Object.create(null);

    this.connect();
  }

  //#region Public API

  // public addEventListener(eventName: 'message', listener: (eventName: MessageEvent) => void): void;
  // public addEventListener(eventName: 'open', listener: () => void): void;
  // public addEventListener(eventName: 'error', listener: (eventName: Error) => void): void;
  // public addEventListener(eventName: 'close', listener: (eventName: CloseEvent) => void): void;
  public addEventListener(eventName: string, listener: (eventName: any) => void) {
    const listeners = this.eventListeners[eventName] || (this.eventListeners[eventName] = new Set());
    listeners.add(listener);
  }

  public removeEventListener(eventName: string, listener: (eventName: any) => void) {
    this.eventListeners[eventName]?.delete(listener);
  }

  //TODO: [on]/[off]
  // public on<T = any>(eventName: string, callback: EventHandler<T>): void {
  //   if (!this.handlers[eventName]) this.handlers[eventName] = [];
  //   this.handlers[eventName].push(callback as EventHandler);
  // }
  // public off<T = any>(eventName: string, callback?: EventHandler<T>): void {
  //   const list = this.handlers[eventName];
  //   if (!list) return;
  //   this.handlers[eventName] = list.filter(cb => cb !== callback);
  // }

  public emit(eventName: string, data?: any): void {
    const packet = JSON.stringify({ eventName, data });
    this.send(packet);
  }

  public disconnect(code?: number, reason?: string): void {
    this.isClosed = true;
    this.clearConnectTimeoutIfNeeded();
    this.ws?.close(code, reason);
    this.ws = null;
  }

  //#endregion

  //#region Internals

  private connect(): void {
    if (this.ws != null) {
      return;
    }
    this.connectTimeoutHandle = setTimeout(() => {
      this.handleError(new Error('Timeout from connecting to the WebSocket'));
    }, this.connectTimeout);

    this.ws = new WebSocket(this.url.toString(), this.protocols);
    //TODO: [on]/[off]
    // this.ws.onopen = () => this.handleOpen();
    // this.ws.onmessage = (e) => this.handleMessage(e);
    // this.ws.onerror = () => this.handleError(new Error('WebSocket error'));
    // this.ws.onclose = (e) => this.handleClose(e);
    this.ws.addEventListener('message', this.handleMessage);
    this.ws.addEventListener('open', this.handleOpen);
    // @ts-expect-error TypeScript expects (e: Event) => any, but we want (e: WebSocketErrorEvent) => any
    this.ws.addEventListener('error', this.handleError);
    this.ws.addEventListener('close', this.handleClose);
  }

  private send(data: string | ArrayBufferView | Blob | ArrayBufferLike): void {
    if (this.isClosed) {
      this.onError(new Error("Unable to send data: WebSocket is closed"));
      return;
    }

    if (this.retries >= this.maxRetries) {
      this.onError(new Error(`Unable to send data: Exceeded max retries - retries[${this.retries}]`));
      return;
    }

    const ws = this.ws;
    if (ws != null && ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    } else {
      this.sendQueue.push(data);
    }
  }

  //TODO:
  // private emitEvent(eventName: 'message', data: WebSocketMessageEvent): void;
  // private emitEvent(eventName: 'error', data: WebSocketErrorEvent): void;
  // private emitEvent(eventName: 'close', data: WebSocketCloseEvent): void;
  private emitEvent(eventName: 'message', data: MessageEvent): void;
  private emitEvent(eventName: 'open', data?: void): void;
  private emitEvent(eventName: 'error', data: Error): void;
  private emitEvent(eventName: 'close', data: CloseEvent): void;
  private emitEvent(eventName: string, data: any): void {
    const listeners = this.eventListeners[eventName];
    if (listeners) {
      for (const listener of listeners) {
        listener(data);
      }
    }
  }

  private handleOpen = () => {
    this.clearConnectTimeoutIfNeeded();
    this.retries = 0;
    this.emitEvent('open');

    // flush queue
    const sendQueue = this.sendQueue.slice();
    this.sendQueue = [];
    for (const data of sendQueue) {
      this.send(data);
    }
  }

  private handleMessage= (msg: MessageEvent) => {
    try {
      const { eventName, data } = JSON.parse(msg.data);
      this.emitEvent(eventName, data);
    } catch {
      console.error('Invalid JSON from server:', msg.data);
    }
  }

  private handleError = (error: Error) => {
    this.clearConnectTimeoutIfNeeded();
    this.emitEvent('error', error);
    this.reconnectIfNeeded(`error: ${error.message}`);
  }

  private handleClose = (e: CloseEvent) => {
    this.clearConnectTimeoutIfNeeded();
    this.emitEvent('close', e);
    this.reconnectIfNeeded(`close: code=${e.code} reason=${e.reason}`);
  }

  private clearConnectTimeoutIfNeeded() {
    if (this.connectTimeoutHandle != null) {
      clearTimeout(this.connectTimeoutHandle);
      this.connectTimeoutHandle = null;
    }
  }

  private reconnectIfNeeded(reason: string) {
    if (this.ws) {
      //TODO: [on]/[off]
      // this.ws.onopen = this.ws.onmessage = this.ws.onerror = this.ws.onclose = null;

      this.ws.removeEventListener('message', this.handleMessage);
      this.ws.removeEventListener('open', this.handleOpen);
      this.ws.removeEventListener('close', this.handleClose);
      // WebSocket throws errors if we don't handle the error event.
      // Specifically when closing a ws in CONNECTING readyState,
      // WebSocket will have `WebSocket was closed before the connection was established` error.
      // We won't like to have the exception, so set a noop error handler.
      this.ws.onerror = () => {};
      this.ws = null;
    }

    if (this.isClosed) {
      return;
    }

    if (this.retries >= this.maxRetries) {
      this.onError(new Error('Exceeded max retries'));
      //TODO:
      this.disconnect();
      return;
    }

    setTimeout(() => {
      this.retries++;
      this.connect();
      this.onReconnect(reason);
    }, this.retriesInterval);
  }

  /** WebSocket: readyState property
   * [MDN Reference](https://developer.mozilla.org/docs/Web/API/WebSocket/readyState)
   * | value  | Static                 | state      |
   * | ------ | ---------------------- | ---------- |
   * | `0`    | `WebSocket.CONNECTING` | CONNECTING |
   * | `1`    | `WebSocket.OPEN`       | OPEN       |
   * | `2`    | `WebSocket.CLOSING`    | CLOSING    |
   * | `3`    | `WebSocket.CLOSED`     | CLOSED     |
   */
  public get readyState(): number {
    if (this.isClosed) {
      return WebSocket.CLOSED;
    }

    return this.ws?.readyState ?? WebSocket.CONNECTING;
  }

  //#endregion
}
