import {
  REALTIME_CONFIG,
  REALTIME_EVENTS,
} from "./realtime.constants";

import {
  realtimeLogger,
} from "./realtime.logger";

import {
  registerRealtimeAuthLifecycle,
  revokeRealtimeSocket,
} from "./auth/realtime-auth.lifecycle";

import {
  requireRealtimeIdentity,
} from "./auth/realtime-auth.guards";

import {
  normalizeRealtimeAuthError,
} from "./auth/realtime-auth.errors";

import {
  REALTIME_AUTH_ERROR_CODES,
} from "./auth/realtime-auth.constants";

import type {
  RealtimeServer,
  RealtimeSocket,
} from "./realtime.types";
import {
  joinIdentityRooms,
} from "./rooms/realtime-room.service";
import {
  registerRealtimeRoomHandlers,
} from "./rooms/realtime-room.handlers";

const registerPingHandler = (
  socket: RealtimeSocket,
): void => {
  socket.on(
    REALTIME_EVENTS.SERVER_PING,

    (acknowledgement) => {
      if (
        typeof acknowledgement !==
        "function"
      ) {
        return;
      }

      try {
        requireRealtimeIdentity(
          socket,
        );

        acknowledgement({
          success: true,

          serverTime:
            new Date().toISOString(),

          protocolVersion:
            REALTIME_CONFIG
              .PROTOCOL_VERSION,
        });
      } catch (error) {
        const normalized =
          normalizeRealtimeAuthError(
            error,
          );

        revokeRealtimeSocket(
          socket,

          normalized.code,
        );
      }
    },
  );
};

const registerDisconnectHandlers = (
  socket: RealtimeSocket,
): void => {
  socket.on(
    REALTIME_EVENTS.DISCONNECTING,

    (reason) => {
      realtimeLogger.debug(
        "Socket disconnecting.",

        {
          socketId: socket.id,

          reason,

          roomCount:
            socket.rooms.size,
        },
      );
    },
  );

  socket.on(
    REALTIME_EVENTS.DISCONNECT,

    (reason) => {
      const connectedAt =
        Date.parse(
          socket.data.connectedAt,
        );

      const connectionDurationMs =
        Number.isFinite(connectedAt)
          ? Math.max(
              0,

              Date.now() - connectedAt,
            )
          : null;

      socket.data.authenticated = false;

      socket.data.authorizationValid = false;

      delete socket.data.identity;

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

const handleConnection = async (
  socket: RealtimeSocket,
): Promise<void> => {
  const identity =
    socket.data.identity;

  if (
    !socket.data.authenticated ||
    !socket.data.authorizationValid ||
    !identity
  ) {
    revokeRealtimeSocket(
      socket,

      REALTIME_AUTH_ERROR_CODES
        .AUTHENTICATION_REQUIRED,
    );

    return;
  }

  socket.data.connectedAt =
    new Date().toISOString();

  registerDisconnectHandlers(socket);

  registerRealtimeAuthLifecycle(
    socket,
  );

  try {
    await joinIdentityRooms(socket);
    registerRealtimeRoomHandlers(socket);
  } catch (error) {
    const normalized = normalizeRealtimeAuthError(error);
    revokeRealtimeSocket(socket, normalized.code);
    return;
  }

  if (!socket.connected) {
    return;
  }

  registerPingHandler(socket);

  realtimeLogger.debug(
    "Authenticated socket connected.",

    {
      socketId: socket.id,

      authType: identity.type,

      transport:
        socket.conn.transport.name,
    },
  );

  socket.emit(
    REALTIME_EVENTS.SERVER_READY,

    {
      protocolVersion:
        REALTIME_CONFIG
          .PROTOCOL_VERSION,

      connectedAt:
        socket.data.connectedAt,

      authenticated: true,

      authType: identity.type,
    },
  );
};

export const registerRealtimeConnectionHandlers =
  (
    io: RealtimeServer,
  ): void => {
    io.on(
      REALTIME_EVENTS.CONNECTION,

      handleConnection,
    );

    io.engine.on(
      REALTIME_EVENTS.CONNECTION_ERROR,

      (error) => {
        realtimeLogger.debug(
          "Socket connection failed.",

          {
            code: error.code,
          },
        );
      },
    );
  };
