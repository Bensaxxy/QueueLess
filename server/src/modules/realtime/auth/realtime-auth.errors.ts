import {
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

import type {
  RealtimeAuthErrorCode,
  RealtimeAuthErrorPayload,
} from "./realtime-auth.types";

export class RealtimeAuthError extends Error {
  public readonly code:
    RealtimeAuthErrorCode;

  public readonly retryable: boolean;

  constructor(
    message: string,

    code: RealtimeAuthErrorCode,

    retryable = false,
  ) {
    super(message);

    this.name = "RealtimeAuthError";

    this.code = code;

    this.retryable = retryable;

    Object.setPrototypeOf(
      this,
      new.target.prototype,
    );
  }
}

export class RealtimeHandshakeError
  extends Error {
  public readonly data:
    RealtimeAuthErrorPayload;

  constructor(
    message: string,

    data: RealtimeAuthErrorPayload,
  ) {
    super(message);

    this.name =
      "RealtimeHandshakeError";

    this.data = data;
  }
}

export const normalizeRealtimeAuthError = (
  error: unknown,
): RealtimeAuthError => {
  if (
    error instanceof RealtimeAuthError
  ) {
    return error;
  }

  return new RealtimeAuthError(
    "Authentication is temporarily unavailable.",

    REALTIME_AUTH_ERROR_CODES
      .AUTHENTICATION_UNAVAILABLE,

    true,
  );
};

export const createHandshakeError = (
  error: unknown,
): RealtimeHandshakeError => {
  const normalized =
    normalizeRealtimeAuthError(error);

  return new RealtimeHandshakeError(
    normalized.message,

    {
      code: normalized.code,

      retryable:
        normalized.retryable,
    },
  );
};