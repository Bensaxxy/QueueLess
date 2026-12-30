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
import { AUTH_COOKIES } from "../../auth/auth.constants";

const getCookie = (cookieHeader: string | undefined, name: string): string | undefined => {
  if (!cookieHeader) return undefined;
  for (const entry of cookieHeader.split(";")) {
    const separator = entry.indexOf("=");
    if (separator < 0 || entry.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(entry.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
};

type MiddlewareNext = (
  error?: Error,
) => void;

const authAttempts = new Map<string, number[]>();

const allowAuthAttempt = (address: string): boolean => {
  const now = Date.now();
  const attempts = (authAttempts.get(address) ?? []).filter(
    (timestamp) => now - timestamp < REALTIME_AUTH_CONFIG.AUTH_ATTEMPT_WINDOW_MS,
  );
  if (attempts.length >= REALTIME_AUTH_CONFIG.MAX_AUTH_ATTEMPTS_PER_MINUTE) {
    authAttempts.set(address, attempts);
    return false;
  }
  attempts.push(now);
  authAttempts.set(address, attempts);
  if (authAttempts.size > 10_000) {
    for (const [key, timestamps] of authAttempts) {
      if (timestamps.every((timestamp) => now - timestamp >= REALTIME_AUTH_CONFIG.AUTH_ATTEMPT_WINDOW_MS)) authAttempts.delete(key);
    }
  }
  return true;
};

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
      if (!allowAuthAttempt(socket.handshake.address)) {
        throw new RealtimeAuthError(
          "Too many real-time authentication attempts. Try again shortly.",
          REALTIME_AUTH_ERROR_CODES.AUTHENTICATION_UNAVAILABLE,
          true,
        );
      }
      const authPayload = socket.handshake.auth;
      if (authPayload && typeof authPayload === "object" && (authPayload as { type?: unknown }).type === "business") {
        const auth = authPayload as { type: "business"; accessToken?: string };
        if (!auth.accessToken) {
          auth.accessToken = getCookie(socket.handshake.headers.cookie, AUTH_COOKIES.ACCESS_TOKEN);
        }
      }

      const parsed =
        parseRealtimeCredentials(
          authPayload,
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
