import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";

import { env } from "../config/env";

let io: Server | null = null;

export const initializeSocket = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    if (env.NODE_ENV === "development") {
      console.log(`Socket connected: ${socket.id}`);
    }

    socket.on("disconnect", (reason) => {
      if (env.NODE_ENV === "development") {
        console.log(`Socket disconnected: ${socket.id} (${reason})`);
      }
    });
  });

  return io;
};

export const getSocketIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
