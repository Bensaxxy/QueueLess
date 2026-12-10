import { createServer } from "node:http";

import app from "./app";
import { env } from "./config/env";

import { connectDatabase, disconnectDatabase } from "./config/database";

import { initializeModels } from "./config/models";
import { initializeSocket } from "./sockets/socket";

const httpServer = createServer(app);

const io = initializeSocket(httpServer);

let isShuttingDown = false;

// ========================================
// GRACEFUL SHUTDOWN
// ========================================

const shutdown = async (signal: string, exitCode = 0): Promise<void> => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`\nReceived ${signal}. Shutting down...`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out");

    process.exit(1);
  }, 10000);

  forceShutdown.unref();

  try {
    await new Promise<void>((resolve) => {
      io.close(() => resolve());
    });

    console.log("HTTP and Socket.IO servers closed");

    await disconnectDatabase();

    clearTimeout(forceShutdown);

    process.exit(exitCode);
  } catch (error) {
    console.error("Shutdown error:", error);

    clearTimeout(forceShutdown);

    process.exit(1);
  }
};

// ========================================
// START SERVER
// ========================================

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    await initializeModels();

    httpServer.listen(env.PORT, () => {
      console.log("");
      console.log("========================================");
      console.log("       QueueLess API is running");
      console.log("========================================");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Port: ${env.PORT}`);
      console.log(`API: http://localhost:${env.PORT}`);
      console.log(`Health: http://localhost:${env.PORT}/api/v1/health`);
      console.log("Database: MongoDB connected");
      console.log("Socket.IO: Initialized");
      console.log("========================================");
      console.log("");
    });
  } catch (error) {
    console.error("Failed to start QueueLess:", error);

    await disconnectDatabase().catch(console.error);

    process.exit(1);
  }
};

// ========================================
// SERVER ERRORS
// ========================================

httpServer.on("error", (error) => {
  console.error("HTTP server error:", error);

  void shutdown("HTTP_SERVER_ERROR", 1);
});

// ========================================
// PROCESS SIGNALS
// ========================================

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

// ========================================
// INITIALIZE APPLICATION
// ========================================

void startServer();
