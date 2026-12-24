import {
  SESSION_ERROR_CODES,
} from "./session.constants";

import type {
  SessionIdentity,
  SessionSnapshot,
} from "./session.types";

let generation = 0;

let currentIdentity:
  SessionIdentity | null = null;

let sessionController:
  AbortController | null = null;

export class SessionEndedError extends Error {
  readonly code =
    SESSION_ERROR_CODES.SESSION_ENDED;

  constructor(
    message = "The authenticated session has ended.",
  ) {
    super(message);

    this.name = "SessionEndedError";
  }
}

export const getSessionIdentity =
  (): SessionIdentity | null => {
    return currentIdentity
      ? { ...currentIdentity }
      : null;
  };

export const startSession = (
  userId: string,
): SessionIdentity => {
  const normalizedUserId = userId.trim();

  if (!normalizedUserId) {
    throw new Error(
      "A valid user ID is required.",
    );
  }

  if (
    currentIdentity?.userId ===
      normalizedUserId &&
    sessionController &&
    !sessionController.signal.aborted
  ) {
    return { ...currentIdentity };
  }

  sessionController?.abort();

  generation += 1;

  sessionController =
    new AbortController();

  currentIdentity = {
    userId: normalizedUserId,
    generation,
  };

  return { ...currentIdentity };
};

export const invalidateSession =
  (): SessionIdentity | null => {
    const previousIdentity =
      getSessionIdentity();

    generation += 1;

    sessionController?.abort();

    sessionController = null;

    currentIdentity = null;

    return previousIdentity;
  };

export const captureSession =
  (): SessionSnapshot | null => {
    if (
      !currentIdentity ||
      !sessionController ||
      sessionController.signal.aborted
    ) {
      return null;
    }

    return {
      identity: {
        ...currentIdentity,
      },

      signal:
        sessionController.signal,
    };
  };

export const isCurrentSession = (
  identity: SessionIdentity,
): boolean => {
  return (
    currentIdentity !== null &&
    currentIdentity.userId ===
      identity.userId &&
    currentIdentity.generation ===
      identity.generation &&
    sessionController !== null &&
    !sessionController.signal.aborted
  );
};

export const assertCurrentSession = (
  identity: SessionIdentity,
): void => {
  if (!isCurrentSession(identity)) {
    throw new SessionEndedError();
  }
};

export const requireSession =
  (): SessionSnapshot => {
    const session = captureSession();

    if (!session) {
      throw new SessionEndedError(
        "No authenticated session is available.",
      );
    }

    return session;
  };

export const isSessionEndedError = (
  error: unknown,
): error is SessionEndedError => {
  return error instanceof SessionEndedError;
};