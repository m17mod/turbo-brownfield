import { Server as WSServer, WebSocket, ServerOptions } from "ws";
import { EventEmitter } from "events";
import { IncomingMessage } from "http";
import crypto from "crypto";

// ● SocketWrapper: يغلف ws.WebSocket ليضيف on/emit وإدارة الغرف
export class SocketWrapper extends EventEmitter {
    public readonly id = crypto.randomUUID();
    public readonly rooms = new Set<string>();

    constructor(
        private readonly socket: WebSocket,
        private readonly server: ServerWrapper
    ) {
        super();

        // حين يستلم رسالة، نتوقع JSON { event, data }
        socket.on("message", (raw) => {
            let msg: { eventName: string; data: any };
            try {
                msg = JSON.parse(raw.toString());
            } catch {
                return;
            }
            this.emit(msg.eventName, msg.data);
        });

        // تمرير حدث الإغلاق
        socket.on("close", () => this.emit("disconnect"));
    }

    // يرسل رسالة JSON إلى العميل
    public emitEvent(eventName: string, data?: any) {
        this.socket.send(JSON.stringify({ eventName, data }));
    }

    // انضمام إلى غرفة
    public join(room: string) {
        this.server.addToRoom(room, this);
        this.rooms.add(room);
    }

    // مغادرة غرفة
    public leave(room: string) {
        this.server.removeFromRoom(room, this);
        this.rooms.delete(room);
    }

    // اختيار غرفة للبث
    public to(room: string) {
        return {
            emit: (eventName: string, data: any) => this.server.broadcast(room, { eventName, data }),
            broadcast: {
                emit: (eventName: string, data: any) => this.server.broadcast(room, { eventName, data }, this),
            }
        };
    }
}

// ● ServerWrapper: يغلف ws.Server ويُدير الغُرف والاتصالات
export class ServerWrapper extends EventEmitter {
    private rooms = new Map<string, Set<SocketWrapper>>();
    private wss: WSServer;

    constructor(options?: ServerOptions) {
        super();
        this.wss = new WSServer(options);
        this.wss.on("connection", (ws: WebSocket, req) => this.handleConnection(ws, req));
    }

    private handleConnection(ws: WebSocket, req: IncomingMessage) {
        const socket = new SocketWrapper(ws, this);

        // each socket auto-joins its own private room by id
        socket.join(socket.id);

        this.emit("connection", socket, req);

        socket.on("disconnect", () => {
            // نظّف كل الغُرف عند الانقطاع
            for (const room of socket.rooms) {
                this.removeFromRoom(room, socket);
            }
        });
    }

    public getRoom(roomId: string) {
        return this.rooms.get(roomId);
    };

    public getRoomsInfo() {
        return Array.from(this.rooms.entries()).map(([roomId, clients]) => ({
            roomId,
            count: clients.size,
        }));
    }


    /* تُرجع قائمة معرفات الـ Socket الموجودين في الغرفة roomId */
    public getClientIdsInRoom(roomId: string): string[] {
        const clients = this.rooms.get(roomId);
        if (!clients) return [];
        return Array.from(clients).map(socketWrapper => socketWrapper.id);
    }


    // إضافة سوكيت للغرفة
    public addToRoom(room: string, socket: SocketWrapper) {
        if (!this.rooms.has(room)) this.rooms.set(room, new Set());
        this.rooms.get(room)!.add(socket);
    }

    // إزالة سوكيت من الغرفة
    public removeFromRoom(room: string, socket: SocketWrapper) {
        const s = this.rooms.get(room);
        if (!s) return;
        s.delete(socket);
        if (s.size === 0) this.rooms.delete(room);
    }

    // بث رسالة لكل سوكيتات الغرفة (ما عدا المرسل إن حُدِّد)
    public broadcast(room: string, packet: { eventName: string; data: any }, except?: SocketWrapper) {
        const s = this.rooms.get(room);
        if (!s) return;
        for (const client of s) {
            if (client !== except) client.emitEvent(packet.eventName, packet.data);
        }
    }
}
