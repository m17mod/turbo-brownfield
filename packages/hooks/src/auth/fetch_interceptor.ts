import { fetchTokens } from "./fetch_api";
import * as storage from "../api/storage";
import { API_URL, REFRESH_TOKEN } from "@repo/utils/constants";

export const setupFetchInterceptor = ({
    originalFetch,
    token,
    setToken,
    onLogout,
}: {
    originalFetch: typeof window.fetch,
    token: string | null;
    setToken: React.Dispatch<React.SetStateAction<string | null>>;
    onLogout: () => void;
}) => {
    let isRefreshing = false;
    let failedQueue: {
        resolve: (value: string | null) => void; // token
        reject: (reason?: any) => void; // error
    }[] = [];

    const processQueue = (error: any, token: string | null = null) => {
        failedQueue.forEach((prom) => {
            if (error) {
                prom.reject(error);
            } else {
                prom.resolve(token);
            }
        });
        failedQueue = [];
    };

    return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const inputUrl = input instanceof Request ? input.url : typeof input === "string" ? input : input.toString();

        // Intercept only API requests
        if (!inputUrl.startsWith(API_URL)) {
            return originalFetch(input, init);
        }

        const headers = new Headers(init?.headers || {});

        if (token && !headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        const updatedInit = { ...init, headers };
        const response = await originalFetch(input, updatedInit);

        if (
            response.status === 401 &&
            (await response.clone().json()).error?.code === "token_expired"
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({
                        resolve: async (newToken) => {
                            headers.set("Authorization", `Bearer ${newToken}`);
                            resolve(await originalFetch(input, { ...init, headers }));
                        },
                        reject,
                    });
                });
            }

            isRefreshing = true;

            try {
                const refresh_token = await storage.get(REFRESH_TOKEN);
                if (!refresh_token) throw new Error("No refresh token");

                const res = await fetchTokens(refresh_token);

                if (res.ok) {
                    const newToken = res.token;

                    setToken(newToken);
                    processQueue(null, newToken);

                    headers.set("Authorization", `Bearer ${newToken}`);
                    return await originalFetch(input, { ...init, headers });
                } else {
                    processQueue(new Error("Refresh failed"));
                    onLogout();
                    return response;
                }
            } catch (err) {
                processQueue(err);
                onLogout();
                return response;
            } finally {
                isRefreshing = false;
            }
        }

        return response;
    };
};
