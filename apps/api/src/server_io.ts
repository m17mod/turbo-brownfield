import { ServerWrapper as Server, SocketWrapper } from "./websocket";
import type { IncomingMessage } from "node:http";
import * as jwt from "./utils/jwt";

export const createServerIO = (server: any): Server => {
    const io = new Server({
        server,
        path: "/api/v1/socket",
        verifyClient: async (info, done) => {
            const token = info.req.headers["sec-websocket-protocol"] || "";
            try {
                if (!token) {
                    done(false, 401, "No valid API key provided.");
                }
                const data = await jwt.decode(token, String(process.env.JWT_SECRET_RT));
                (info.req as any).user = { id: String(data?.sub) };
                done(true, 200);
            } catch {
                done(false, 401, "No valid API key provided.");
            }
        },
    });

    io.on("connection", (socket: SocketWrapper, req: IncomingMessage) => {
        const acct_id = (req as any)?.user?.id;

        socket.on("disconnect", () => {
            console.log("[ws]", "Disconnected");

            socket.rooms.forEach((room) => {
                socket.to(room).emit("stop_typing", { acct_id });
                console.log("[ws]", `User left room: ${room}`);
            });
        });
    });

    return io;
};
