import { Server, Socket } from "socket.io";

import { JWTUtils } from "../utils";
import { IJWTPayload } from "../types";

class SocketService {
  private io: Server | null = null;

  init(io: Server): void {
    this.io = io;

    io.use((socket: Socket, next) => {
      try {
        const authToken = socket.handshake.auth?.token;
        const headerToken = socket.handshake.headers?.authorization;
        const rawToken =
          typeof authToken === "string"
            ? authToken
            : typeof headerToken === "string"
            ? headerToken
            : "";

        const token = rawToken.startsWith("Bearer ")
          ? rawToken.slice(7).trim()
          : rawToken.trim();

        if (!token) {
          return next(new Error("Authentication error: Token not provided"));
        }

        const decoded = JWTUtils.verifyToken(token);
        socket.data.user = decoded;
        next();
      } catch {
        next(new Error("Authentication error: Invalid or expired token"));
      }
    });

    io.on("connection", (socket: Socket) => {
      const user = socket.data.user as IJWTPayload | undefined;
      console.log(`🔌 Socket connected: ${socket.id}`);

      if (user?.userId) {
        socket.join(user.userId);
        console.log(`👤 User ${user.userId} joined their notification room`);
      }

      socket.on("join", (userId: string) => {
        if (user?.userId && userId === user.userId) {
          socket.join(user.userId);
        }
      });

      socket.on("disconnect", () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
      });
    });
  }

  emitToUser(userId: string, event: string, data: any): void {
    if (!this.io) {
      console.warn("⚠️  SocketService not initialized");
      return;
    }
    this.io.to(userId).emit(event, data);
  }
}

export default new SocketService();
