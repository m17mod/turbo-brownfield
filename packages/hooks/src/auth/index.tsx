"use client";

import React, {
    createContext,
    use,
    useRef,
    useState,
    useCallback,
    useEffect,
    useLayoutEffect,
} from "react";
import * as storage from "../api/storage_secure";
import { useRouter } from "../api/router";
import * as jwt from "./jwt";
import { WebSocketWithReconnect as Socket} from "../WebSocketWithReconnect";
import {fetchTokens, fetchSignIn, fetchSignUp, fetchWhoAmI} from "./fetch_api";
import { setupFetchInterceptor } from "./fetch_interceptor";
import { REFRESH_TOKEN, WSS_URL } from "@repo/utils/constants";
import type { SignInSchema } from "@repo/ui/src/schema/signin";
import type { SignUpSchema } from "@repo/ui/src/schema/signup";
import {AccountSchema} from "@repo/ui/src/schema/accounts";

interface AuthContextType {
    id: string | null | undefined;
    roles: string[] | null;
    socket: Socket | undefined,
    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoggedIn: boolean;
    isLoading: boolean;
    signUp: (credentials: SignUpSchema) => Promise<IResponse>;
    signIn: (credentials: SignInSchema) => Promise<IResponse>;
    signOut: () => Promise<void>;
    whoAmI: () => Promise<AccountSchema | undefined>;
}

const AuthContext = createContext<AuthContextType | undefined | null>(undefined);

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
    const [payload, setPayload] = useState<IPayload | null | undefined>(null);
    const [roles, setRoles] = useState<string[] | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [refreshToken, setRefreshToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const socket = useRef<Socket | undefined>(undefined);
    const router = useRef(useRouter());

    // Sign in
    const signIn = useCallback(async (credentials: SignInSchema) => {
        const data = await fetchSignIn(credentials);
        if (!data.ok) {
            return data;
        }

        await storage.set(REFRESH_TOKEN, data.session);

        React.startTransition(async () => {
            setToken(data.token);
            setRefreshToken(data.session);
        });

        let path = "/dashboard";
        if ((await jwt.decode(data.session)).roles?.includes("admin")) {
            path = "/admin";
        }

        if (typeof window !== "undefined") {
            router.current.push(path);
        } else {
            router.current.replace(path);
        }

        return data;
    }, [router]);

    // Sign up
    const signUp = useCallback(async (credentials: SignUpSchema) => {
        return await fetchSignUp(credentials);
    }, []);

    // Sign out
    const signOut = async () => {
        try {
            await storage.remove(REFRESH_TOKEN);
            React.startTransition(async () => {
                setToken(null);
                setRefreshToken(null);
                setPayload(null);
                socket.current?.disconnect();
            });
            if (typeof window !== "undefined") {
                const path = window.location.pathname;
                router.current.push(`/login?redirect=${encodeURIComponent(path)}`);
            } else {
                router.current.replace("/login");
            }
        } catch {
            // ignore
        }
    };

    const whoAmI = useCallback(async () => {
        // try {
        //     const res = await fetch("http://localhost:3000/api/v1/auth/whoami");
        //     console.log("[User]", await res.json());
        //     return (await res.json()) as AccountSchema;
        // } catch (error) {
        //     console.log("[Auth]", error);
        // }
        const res = await fetchWhoAmI(token!);
        return res.data;
    }, [token]);

    // Initialize auth on mount
    useEffect(() => {
        (async () => {
            const refresh_token = await storage.get(REFRESH_TOKEN);
            setRefreshToken(refresh_token);
            if (refresh_token) {
                // Tokens: update
                const res = await fetchTokens(refresh_token);
                if (!res.ok) {
                    setToken(null);
                    // Session errors: parameter_missing, resource_missing
                    if ([400, 404].includes(res.status)) {
                        await signOut();
                    }
                } else {
                    setToken(res.token);
                }
            } else {
                /**
                 * Logout Logic - Middleware
                 *
                 * ```
                 * /src
                 * ├── /web
                 * │   └── middleware.ts
                 * ├── /native
                 * │   └── _layout.tsx
                 * └── /hooks
                 *     └── auth.tsx
                 * ```
                 */
            }

            setIsLoading(false);
        })();
    }, []);

    /**
     * JWT: verify `session` token
     */
    useEffect(() => {
        if (!refreshToken) return;

        (async () => {
            const ok = await jwt.ok(refreshToken);
            if (!ok) {
                await signOut();
            }
            setRoles((await jwt.decode(refreshToken))!.roles!);
        })();
    }, [refreshToken]);

    useLayoutEffect(() => {
        const originalFetch = window.fetch;

        window.fetch = setupFetchInterceptor({ originalFetch, token, setToken, onLogout: signOut });

        return () => {
            window.fetch = originalFetch;
        };
    }, [token]);

    /**
     * WebSocket
     */
    useEffect(() => {
        const handleOpen = () => {
            console.log("[WS]", "opened");
        };

        const handleClose = () => {
            console.log("[WS]", "closed");
        };

        if (!navigator.onLine)
        if (refreshToken) {
            // Create connection with websocket
            socket.current = new Socket(WSS_URL + "/api/v1/socket", refreshToken, {
                // maxRetries: 200,
                // retriesInterval: 2500,
                // connectTimeout: 5000,
            });

            socket.current.addEventListener("open", handleOpen);
            socket.current.addEventListener("close", handleClose);
        }

        return () => {
            socket.current?.removeEventListener("open", handleOpen);
            socket.current?.removeEventListener("close", handleClose);
            socket.current?.disconnect();
        };
    }, [refreshToken]);

    const value: AuthContextType = {
        id: payload && payload?.sub,
        roles,
        socket: socket.current,
        token,
        refreshToken,
        isAuthenticated: !!token,
        isLoggedIn: !!refreshToken,
        isLoading,
        signUp,
        signIn,
        signOut,
        whoAmI,
    };

    if (isLoading) {
        return null;
    }

    return (
        <AuthContext value={value}>
            {children}
        </AuthContext>
    );
};

export const useAuth = (): AuthContextType => {
    const auth = use(AuthContext);
    if (!auth) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return auth;
};
