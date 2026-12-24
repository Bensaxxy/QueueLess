import {
  REALTIME_AUTH_CONFIG,
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import {
  RealtimeAuthError,
  createHandshakeError,
} from "./realtime-auth.errors";

import {
  parseRealtimeCredentials,
} from "./realtime-auth.validation";

import {
  authenticateRealtimeConnection,
} from "./realtime-auth.service";

import {
  realtimeLogger,
} from "../realtime.logger";

import type {
  RealtimeSocket,
} from "../realtime.types";

type MiddlewareNext = (
  error?: Error,
) => void;

export const realtimeAuthMiddleware =
  async (
    socket: RealtimeSocket,

    next: MiddlewareNext,
  ): Promise<void> => {
    const controller =
      new AbortController();

    let timeout:
      | ReturnType<typeof setTimeout>
      | undefined;

    socket.data.authenticated = false;

    socket.data.authorizationValid = false;

    try {
      const parsed =
        parseRealtimeCredentials(
          socket.handshake.auth,
        );

      // Do not retain credentials in
      // the handshake after parsing.
      socket.handshake.auth = {};

      if (!parsed.success) {
        throw new RealtimeAuthError(
          "Valid authentication credentials are required.",

          REALTIME_AUTH_ERROR_CODES
            .INVALID_AUTH_PAYLOAD,
        );
      }

      const timeoutPromise =
        new Promise<never>(
          (_, reject) => {
            timeout = setTimeout(
              () => {
                controller.abort();

                reject(
                  new RealtimeAuthError(
                    "Authentication timed out.",

                    REALTIME_AUTH_ERROR_CODES
                      .AUTHENTICATION_TIMEOUT,

                    true,
                  ),
                );
              },

              REALTIME_AUTH_CONFIG
                .AUTHENTICATION_TIMEOUT_MS,
            );
          },
        );

      const identity =
        await Promise.race([
          authenticateRealtimeConnection(
            parsed.data,

            controller.signal,
          ),

          timeoutPromise,
        ]);

      controller.signal.throwIfAborted();

      socket.data.identity = identity;

      socket.data.authenticated = true;

      socket.data.authorizationValid = true;
    } catch (error) {
      controller.abort();

      delete socket.data.identity;

      socket.data.authenticated = false;

      socket.data.authorizationValid = false;

      const handshakeError =
        createHandshakeError(error);

      realtimeLogger.debug(
        "Socket authentication rejected.",

        {
          code:
            handshakeError.data.code,
        },
      );

      next(handshakeError);

      return;
    } finally {
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }

      socket.handshake.auth = {};
    }

    next();
  };