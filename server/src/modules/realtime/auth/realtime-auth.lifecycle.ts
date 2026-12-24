import {
  REALTIME_AUTH_CONFIG,
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import {
  normalizeRealtimeAuthError,
} from "./realtime-auth.errors";

import {
  revalidateRealtimeIdentity,
} from "./realtime-auth.service";

import {
  REALTIME_EVENTS,
} from "../realtime.constants";

import {
  realtimeLogger,
} from "../realtime.logger";

import type {
  RealtimeSocket,
} from "../realtime.types";

import type {
  RealtimeAuthErrorCode,
} from "./realtime-auth.types";

export const revokeRealtimeSocket = (
  socket: RealtimeSocket,

  code: RealtimeAuthErrorCode,
): void => {
  socket.data.authenticated = false;

  socket.data.authorizationValid = false;

  delete socket.data.identity;

  if (!socket.connected) {
    return;
  }

  socket.emit(
    REALTIME_EVENTS.AUTH_REVOKED,

    {
      code,

      occurredAt:
        new Date().toISOString(),
    },
  );

  socket.disconnect(true);
};

export const registerRealtimeAuthLifecycle =
  (
    socket: RealtimeSocket,
  ): void => {
    const identity =
      socket.data.identity;

    if (
      !identity ||
      !socket.data.authenticated
    ) {
      revokeRealtimeSocket(
        socket,

        REALTIME_AUTH_ERROR_CODES
          .AUTHENTICATION_REQUIRED,
      );

      return;
    }

    let disposed = false;

    let expiryTimeout:
      | ReturnType<typeof setTimeout>
      | undefined;

    let revalidationTimeout:
      | ReturnType<typeof setTimeout>
      | undefined;

    let activeController:
      | AbortController
      | undefined;

    const cleanup = (): void => {
      disposed = true;

      if (expiryTimeout !== undefined) {
        clearTimeout(expiryTimeout);
      }

      if (
        revalidationTimeout !==
        undefined
      ) {
        clearTimeout(
          revalidationTimeout,
        );
      }

      activeController?.abort();
    };

    const scheduleExpiration =
      (): void => {
        if (
          disposed ||
          identity.expiresAt === null
        ) {
          return;
        }

        const remaining =
          identity.expiresAt -
          Date.now();

        if (remaining <= 0) {
          revokeRealtimeSocket(
            socket,

            REALTIME_AUTH_ERROR_CODES
              .TOKEN_EXPIRED,
          );

          return;
        }

        expiryTimeout = setTimeout(
          scheduleExpiration,

          Math.min(
            remaining,

            REALTIME_AUTH_CONFIG
              .MAX_TIMEOUT_MS,
          ),
        );

        expiryTimeout.unref();
      };

    const revalidate =
      async (): Promise<void> => {
        if (
          disposed ||
          !socket.connected
        ) {
          return;
        }

        const controller =
          new AbortController();

        activeController = controller;

        let deadline:
          | ReturnType<typeof setTimeout>
          | undefined;

        try {
          const timeoutPromise =
            new Promise<never>(
              (_, reject) => {
                deadline = setTimeout(
                  () => {
                    controller.abort();

                    reject(
                      new Error(
                        "Authorization revalidation timed out.",
                      ),
                    );
                  },

                  REALTIME_AUTH_CONFIG
                    .AUTHENTICATION_TIMEOUT_MS,
                );
              },
            );

          await Promise.race([
            revalidateRealtimeIdentity(
              identity,

              controller.signal,
            ),

            timeoutPromise,
          ]);

          if (
            disposed ||
            !socket.connected
          ) {
            return;
          }
        } catch (error) {
          if (
            disposed ||
            !socket.connected
          ) {
            return;
          }

          const normalized =
            normalizeRealtimeAuthError(
              error,
            );

          realtimeLogger.debug(
            "Socket authorization is no longer valid.",

            {
              code: normalized.code,
            },
          );

          revokeRealtimeSocket(
            socket,

            normalized.code,
          );

          return;
        } finally {
          if (deadline !== undefined) {
            clearTimeout(deadline);
          }

          activeController = undefined;
        }

        scheduleRevalidation();
      };

    const scheduleRevalidation =
      (): void => {
        if (
          disposed ||
          !socket.connected
        ) {
          return;
        }

        // Spread database checks across
        // connections to reduce bursts.
        const jitter =
          Math.floor(
            Math.random() * 5000,
          );

        revalidationTimeout =
          setTimeout(
            () => {
              void revalidate();
            },

            REALTIME_AUTH_CONFIG
              .REVALIDATION_INTERVAL_MS +
              jitter,
          );

        revalidationTimeout.unref();
      };

    socket.once(
      "disconnect",

      cleanup,
    );

    scheduleExpiration();

    scheduleRevalidation();
  };