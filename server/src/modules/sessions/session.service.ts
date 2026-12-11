import { Types } from "mongoose";

import { Session } from "./session.model";

import { env } from "../../config/env";

import { generateAuthTokens, hashToken } from "../../utils/token";

import { durationToMilliseconds } from "../../utils/duration";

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

export const createSession = async (
  input: CreateSessionInput,
): Promise<CreateSessionResult> => {
  const sessionId = new Types.ObjectId();

  const now = Date.now();

  const absoluteMaxAge = env.SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

  const refreshMaxAge = Math.min(
    durationToMilliseconds(env.JWT_REFRESH_EXPIRES_IN),
    absoluteMaxAge,
  );

  const expiresAt = new Date(now + refreshMaxAge);

  const absoluteExpiresAt = new Date(now + absoluteMaxAge);

  const tokens = generateAuthTokens(
    input.userId,
    sessionId.toString(),
    input.role,
    Math.floor(refreshMaxAge / 1000),
  );

  await Session.create({
    _id: sessionId,

    userId: new Types.ObjectId(input.userId),

    refreshTokenHash: hashToken(tokens.refreshToken),

    ipAddress: input.metadata?.ipAddress,

    userAgent: input.metadata?.userAgent,

    lastUsedAt: new Date(now),

    expiresAt,

    absoluteExpiresAt,

    isRevoked: false,
  });

  return {
    sessionId: sessionId.toString(),
    tokens,
    refreshMaxAge,
  };
};

export const findSessionById = async (sessionId: string) => {
  return Session.findById(sessionId);
};

export const findSessionWithTokenHash = async (sessionId: string) => {
  return Session.findById(sessionId).select("+refreshTokenHash");
};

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
