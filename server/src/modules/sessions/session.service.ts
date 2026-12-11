import { ClientSession, Types } from "mongoose";

import { Session } from "./session.model";

import { env } from "../../config/env";

import { ApiError } from "../../utils/api-error";

import { generateAuthTokens, hashToken } from "../../utils/token";

import { durationToMilliseconds } from "../../utils/duration";

import {
  AUTH_MESSAGES,
  SESSION_REVOCATION_REASONS,
} from "../auth/auth.constants";

import type { SessionMetadata, AuthTokens } from "../auth/auth.types";

import type { UserRole } from "../../types/enums";

interface CreateSessionInput {
  userId: string;
  role: UserRole;
  metadata?: SessionMetadata;
}

interface CreateSessionResult {
  sessionId: string;
  tokens: AuthTokens;
  refreshMaxAge: number;
}

interface RotateSessionInput {
  sessionId: string;
  userId: string;
  role: UserRole;
  currentRefreshToken: string;
}

// ========================================
// CREATE SESSION
// ========================================

export const createSession = async (
  input: CreateSessionInput,

  databaseSession?: ClientSession,
): Promise<CreateSessionResult> => {
  const sessionId = new Types.ObjectId();

  const now = new Date();

  const absoluteMaxAge = env.SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

  const refreshMaxAge = Math.min(
    durationToMilliseconds(env.JWT_REFRESH_EXPIRES_IN),

    absoluteMaxAge,
  );

  const expiresAt = new Date(now.getTime() + refreshMaxAge);

  const absoluteExpiresAt = new Date(now.getTime() + absoluteMaxAge);

  const tokens = generateAuthTokens(
    input.userId,

    sessionId.toString(),

    input.role,

    Math.floor(refreshMaxAge / 1000),
  );

  const session = new Session({
    _id: sessionId,

    userId: input.userId,

    refreshTokenHash: hashToken(tokens.refreshToken),

    userAgent: input.metadata?.userAgent,

    ipAddress: input.metadata?.ipAddress,

    lastUsedAt: now,

    expiresAt,

    absoluteExpiresAt,

    isRevoked: false,
  });

  await session.save({
    session: databaseSession,
  });

  return {
    sessionId: sessionId.toString(),

    tokens,

    refreshMaxAge,
  };
};

// ========================================
// FIND SESSION
// ========================================

export const findSessionById = async (sessionId: string) => {
  return Session.findById(sessionId);
};

export const findSessionWithTokenHash = async (sessionId: string) => {
  return Session.findById(sessionId).select("+refreshTokenHash");
};

// ========================================
// REVOKE SESSION
// ========================================

export const revokeSession = async (
  sessionId: string,
  reason = "Session revoked",
): Promise<void> => {
  await Session.updateOne(
    {
      _id: sessionId,
      isRevoked: false,
    },
    {
      $set: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    },
  );
};

// ========================================
// REVOKE ALL USER SESSIONS
// ========================================

export const revokeAllUserSessions = async (
  userId: string,
  reason = "All sessions revoked",
): Promise<void> => {
  await Session.updateMany(
    {
      userId,
      isRevoked: false,
    },
    {
      $set: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: reason,
      },
    },
  );
};

// ========================================
// ROTATE REFRESH TOKEN
// ========================================

export const rotateSession = async (
  input: RotateSessionInput,
): Promise<CreateSessionResult> => {
  const session = await findSessionWithTokenHash(input.sessionId);

  if (!session || session.userId.toString() !== input.userId) {
    throw new ApiError(401, AUTH_MESSAGES.SESSION_NOT_FOUND);
  }

  if (session.isRevoked) {
    throw new ApiError(401, AUTH_MESSAGES.SESSION_REVOKED);
  }

  const now = Date.now();

  if (
    session.expiresAt.getTime() <= now ||
    session.absoluteExpiresAt.getTime() <= now
  ) {
    await revokeSession(
      input.sessionId,
      SESSION_REVOCATION_REASONS.SESSION_EXPIRED,
    );

    throw new ApiError(401, AUTH_MESSAGES.SESSION_EXPIRED);
  }

  const currentTokenHash = hashToken(input.currentRefreshToken);

  // Detect reuse of an already rotated token.

  if (session.refreshTokenHash !== currentTokenHash) {
    await revokeSession(
      input.sessionId,
      SESSION_REVOCATION_REASONS.TOKEN_REUSE,
    );

    throw new ApiError(401, AUTH_MESSAGES.REFRESH_TOKEN_REUSED);
  }

  // A session cannot extend beyond its
  // absolute expiration date.

  const remainingSessionLifetime = session.absoluteExpiresAt.getTime() - now;

  const refreshMaxAge = Math.min(
    durationToMilliseconds(env.JWT_REFRESH_EXPIRES_IN),
    remainingSessionLifetime,
  );

  const refreshExpiresInSeconds = Math.floor(refreshMaxAge / 1000);

  if (refreshExpiresInSeconds < 1) {
    await revokeSession(
      input.sessionId,
      SESSION_REVOCATION_REASONS.SESSION_EXPIRED,
    );

    throw new ApiError(401, AUTH_MESSAGES.SESSION_EXPIRED);
  }

  const tokens = generateAuthTokens(
    input.userId,
    input.sessionId,
    input.role,
    refreshExpiresInSeconds,
  );

  const newRefreshTokenHash = hashToken(tokens.refreshToken);

  const newExpiresAt = new Date(now + refreshExpiresInSeconds * 1000);

  // Atomic compare-and-update operation.
  // Only the request holding the current
  // refresh token can successfully rotate it.

  const updateTime = new Date();

  const updatedSession = await Session.findOneAndUpdate(
    {
      _id: input.sessionId,

      userId: input.userId,

      refreshTokenHash: currentTokenHash,

      isRevoked: false,

      expiresAt: {
        $gt: updateTime,
      },

      absoluteExpiresAt: {
        $gt: updateTime,
      },
    },
    {
      $set: {
        refreshTokenHash: newRefreshTokenHash,

        lastUsedAt: updateTime,

        expiresAt: newExpiresAt,
      },
    },
    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  // Another request may have already rotated
  // or revoked the session.

  if (!updatedSession) {
    const latestSession = await findSessionWithTokenHash(input.sessionId);

    if (
      latestSession &&
      !latestSession.isRevoked &&
      latestSession.userId.toString() === input.userId &&
      latestSession.refreshTokenHash !== currentTokenHash
    ) {
      await revokeSession(
        input.sessionId,
        SESSION_REVOCATION_REASONS.TOKEN_REUSE,
      );

      throw new ApiError(401, AUTH_MESSAGES.REFRESH_TOKEN_REUSED);
    }

    throw new ApiError(401, AUTH_MESSAGES.SESSION_REVOKED);
  }

  return {
    sessionId: input.sessionId,

    tokens,

    refreshMaxAge: Math.max(0, newExpiresAt.getTime() - Date.now()),
  };
};
