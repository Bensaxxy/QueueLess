import { REALTIME_CONFIG, REALTIME_EVENTS } from "./realtime.constants";

import { realtimeLogger } from "./realtime.logger";

import type { RealtimeServer, RealtimeSocket } from "./realtime.types";

const registerPingHandler = (socket: RealtimeSocket): void => {
  socket.on(
    REALTIME_EVENTS.SERVER_PING,

    (acknowledgement) => {
      if (typeof acknowledgement !== "function") {
        return;
      }

      acknowledgement({
        success: true,

        serverTime: new Date().toISOString(),

        protocolVersion: REALTIME_CONFIG.PROTOCOL_VERSION,
      });
    },
  );
};

const registerDisconnectHandlers = (socket: RealtimeSocket): void => {
  socket.on(
    REALTIME_EVENTS.DISCONNECTING,

    (reason) => {
      realtimeLogger.debug(
        "Socket disconnecting.",

        {
          socketId: socket.id,

          reason,

          roomCount: socket.rooms.size,
        },
      );
    },
  );

  socket.on(
    REALTIME_EVENTS.DISCONNECT,

    (reason) => {
      const connectedAt = Date.parse(socket.data.connectedAt);

      const connectionDurationMs = Number.isFinite(connectedAt)
        ? Math.max(0, Date.now() - connectedAt)
        : null;

      realtimeLogger.debug(
        "Socket disconnected.",

        {
          socketId: socket.id,

          reason,

          connectionDurationMs,
        },
      );
    },
  );
};

const handleConnection = (socket: RealtimeSocket): void => {
  socket.data.connectedAt = new Date().toISOString();

  socket.data.authenticated = false;

  realtimeLogger.debug(
    "Socket connected.",

    {
      socketId: socket.id,

      transport: socket.conn.transport.name,
    },
  );

  registerPingHandler(socket);

  registerDisconnectHandlers(socket);

  socket.emit(
    REALTIME_EVENTS.SERVER_READY,

    {
      protocolVersion: REALTIME_CONFIG.PROTOCOL_VERSION,

      connectedAt: socket.data.connectedAt,
    },
  );
};

export const registerRealtimeConnectionHandlers = (
  io: RealtimeServer,
): void => {
  io.on(
    REALTIME_EVENTS.CONNECTION,

    handleConnection,
  );

  io.engine.on(
    REALTIME_EVENTS.CONNECTION_ERROR,

    (error) => {
      realtimeLogger.warn(
        "Socket connection failed.",

        {
          code: error.code,

          message: error.message,
        },
      );
    },
  );
};
