import type { Server as HttpServer } from "node:http";

import { Server } from "socket.io";

import {
  REALTIME_CONFIG,
  REALTIME_ERROR_CODES,
  REALTIME_EVENTS,
} from "./realtime.constants";

import { getRealtimeConfiguration, isRealtimeEnabled } from "./realtime.config";

import { RealtimeError } from "./realtime.errors";

import { realtimeLogger } from "./realtime.logger";

import { registerRealtimeConnectionHandlers } from "./realtime.connection";

import { realtimeAuthMiddleware } from "./auth/realtime-auth.middleware";

import { isRealtimeAuthConfigured } from "./auth/realtime-auth.dependencies";
import { clearRealtimeEventRegistry } from "./events/realtime-event.registry";
import { AUTH_COOKIES } from "../auth/auth.constants";

import type {
  RealtimeServer,
  RealtimeHealthStatus,
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  RealtimeSocketData,
} from "./realtime.types";

let realtimeServer: RealtimeServer | null = null;

let attachedHttpServer: HttpServer | null = null;

let shutdownPromise: Promise<void> | null = null;

let isShuttingDown = false;

export const initializeRealtimeServer = (
  httpServer: HttpServer,
): RealtimeServer | null => {
  if (isShuttingDown) {
    throw new RealtimeError(
      "The real-time server is shutting down.",

      REALTIME_ERROR_CODES.SERVER_UNAVAILABLE,
    );
  }

  if (realtimeServer) {
    if (attachedHttpServer !== httpServer) {
      throw new RealtimeError(
        "Socket.IO is already attached to another HTTP server.",

        REALTIME_ERROR_CODES.ALREADY_INITIALIZED,
      );
    }

    return realtimeServer;
  }

  const config = getRealtimeConfiguration();

  if (!config.enabled) {
    realtimeLogger.info("Socket.IO is disabled.");

    return null;
  }

  if (!isRealtimeAuthConfigured()) {
    throw new RealtimeError(
      "Real-time authentication must be configured before initializing Socket.IO.",

      REALTIME_ERROR_CODES.INVALID_CONFIGURATION,
    );
  }

  const allowedOrigins = new Set(config.allowedOrigins);

  const isOriginAllowed = (origin: string | undefined): boolean => {
    // Same-origin requests and
    // non-browser clients may omit Origin.
    if (!origin) {
      return true;
    }

    return allowedOrigins.has(origin);
  };

  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    RealtimeSocketData
  >(httpServer, {
    path: config.path,

    serveClient: false,

    transports: ["polling", "websocket"],

    allowUpgrades: true,

    allowEIO3: false,

    pingInterval: config.pingInterval,

    pingTimeout: config.pingTimeout,

    connectTimeout: config.connectTimeout,

    maxHttpBufferSize: config.maxHttpBufferSize,

    perMessageDeflate: false,

    httpCompression: false,

    cors: {
      origin: (
        origin,

        callback,
      ) => {
        if (isOriginAllowed(origin)) {
          callback(null, true);

          return;
        }

        callback(
          new Error("Socket origin is not allowed."),

          false,
        );
      },

      methods: ["GET", "POST"],

      credentials: true,
    },

    allowRequest: (
      request,

      callback,
    ) => {
      const origin = request.headers.origin;

      const hasAccessCookie = (request.headers.cookie ?? "")
        .split(";")
        .some((entry) => entry.trim().startsWith(`${AUTH_COOKIES.ACCESS_TOKEN}=`));

      if (!origin && hasAccessCookie) {
        callback("Cookie-authenticated socket connections require an allowed Origin.", false);
        return;
      }

      const allowed = isOriginAllowed(origin);

      callback(
        allowed ? null : "Origin not allowed",

        allowed,
      );
    },
  });

  io.use(realtimeAuthMiddleware);

  registerRealtimeConnectionHandlers(io);

  realtimeServer = io;

  attachedHttpServer = httpServer;

  realtimeLogger.info(
    "Socket.IO server initialized.",

    {
      path: config.path,

      protocolVersion: REALTIME_CONFIG.PROTOCOL_VERSION,

      allowedOriginCount: config.allowedOrigins.length,
    },
  );

  return io;
};

export const getRealtimeServer = (): RealtimeServer => {
  if (!realtimeServer || isShuttingDown) {
    throw new RealtimeError(
      "The real-time server is unavailable.",

      REALTIME_ERROR_CODES.NOT_INITIALIZED,
    );
  }

  return realtimeServer;
};

export const getOptionalRealtimeServer = (): RealtimeServer | null => {
  if (isShuttingDown) {
    return null;
  }

  return realtimeServer;
};

export const isRealtimeServerInitialized = (): boolean => {
  return realtimeServer !== null && !isShuttingDown;
};

export const getRealtimeHealthStatus = (): RealtimeHealthStatus => {
  const enabled = isRealtimeEnabled();

  const connectedClients = realtimeServer?.engine.clientsCount ?? 0;

  return {
    enabled,

    status: isShuttingDown
      ? "shutting_down"
      : realtimeServer
        ? "running"
        : enabled
          ? "not_initialized"
          : "disabled",

    connectedClients,

    protocolVersion: REALTIME_CONFIG.PROTOCOL_VERSION,
  };
};

export const shutdownRealtimeServer = (): Promise<void> => {
  if (shutdownPromise) {
    return shutdownPromise;
  }

  const io = realtimeServer;

  if (!io) {
    return Promise.resolve();
  }

  isShuttingDown = true;

  realtimeLogger.info(
    "Shutting down Socket.IO server.",

    {
      connectedClients: io.engine.clientsCount,
    },
  );

  shutdownPromise = (async () => {
    try {
      io.emit(
        REALTIME_EVENTS.SERVER_SHUTDOWN,

        {
          reason: "server_shutdown",

          occurredAt: new Date().toISOString(),
        },
      );

      await new Promise<void>((resolve, reject) => {
        io.close((error) => {
          if (error) {
            reject(error);

            return;
          }

          resolve();
        });
      });

      realtimeLogger.info("Socket.IO server stopped.");
    } finally {
      clearRealtimeEventRegistry();
      realtimeServer = null;

      attachedHttpServer = null;

      isShuttingDown = false;
    }
  })();

  return shutdownPromise;
};
