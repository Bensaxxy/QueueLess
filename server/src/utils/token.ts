import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";

import { env } from "../config/env";
import { UserRole } from "../types/enums";
import { ApiError } from "./api-error";
import { durationToSeconds } from "./duration";

import { AUTH_MESSAGES, JWT_CONFIG } from "../modules/auth/auth.constants";

import type {
  AccessTokenPayload,
  RefreshTokenPayload,
  AuthTokens,
} from "../modules/auth/auth.types";

const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/);

const accessTokenSchema = z.object({
  sub: objectIdSchema,
  sessionId: objectIdSchema,
  role: z.nativeEnum(UserRole),
  type: z.literal("access"),
  exp: z.number().int().positive(),
});

const refreshTokenSchema = z.object({
  sub: objectIdSchema,
  sessionId: objectIdSchema,
  type: z.literal("refresh"),
  jti: z.string().uuid(),
  exp: z.number().int().positive(),
});

// ========================================
// GENERATE ACCESS TOKEN
// ========================================

export const generateAccessToken = (
  userId: string,
  sessionId: string,
  role: UserRole,
  expiresInSeconds = durationToSeconds(env.JWT_ACCESS_EXPIRES_IN),
): string => {
  const payload: AccessTokenPayload = {
    sub: userId,
    sessionId,
    role,
    type: "access",
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    algorithm: JWT_CONFIG.ALGORITHM,
    issuer: JWT_CONFIG.ISSUER,
    audience: JWT_CONFIG.AUDIENCE,
    expiresIn: expiresInSeconds,
  });
};

// ========================================
// GENERATE REFRESH TOKEN
// ========================================

export const generateRefreshToken = (
  userId: string,
  sessionId: string,
  expiresInSeconds = durationToSeconds(env.JWT_REFRESH_EXPIRES_IN),
): string => {
  const payload: RefreshTokenPayload = {
    sub: userId,
    sessionId,
    type: "refresh",
    jti: randomUUID(),
  };

  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    algorithm: JWT_CONFIG.ALGORITHM,
    issuer: JWT_CONFIG.ISSUER,
    audience: JWT_CONFIG.AUDIENCE,
    expiresIn: expiresInSeconds,
  });
};

// ========================================
// GENERATE BOTH TOKENS
// ========================================

export const generateAuthTokens = (
  userId: string,
  sessionId: string,
  role: UserRole,
  refreshExpiresInSeconds?: number,
): AuthTokens => {
  return {
    accessToken: generateAccessToken(userId, sessionId, role),

    refreshToken: generateRefreshToken(
      userId,
      sessionId,
      refreshExpiresInSeconds,
    ),
  };
};

// ========================================
// VERIFY ACCESS TOKEN
// ========================================

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: [JWT_CONFIG.ALGORITHM],
      issuer: JWT_CONFIG.ISSUER,
      audience: JWT_CONFIG.AUDIENCE,
    });

    return accessTokenSchema.parse(decoded);
  } catch {
    throw new ApiError(401, AUTH_MESSAGES.INVALID_ACCESS_TOKEN);
  }
};

// ========================================
// VERIFY REFRESH TOKEN
// ========================================

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
      algorithms: [JWT_CONFIG.ALGORITHM],
      issuer: JWT_CONFIG.ISSUER,
      audience: JWT_CONFIG.AUDIENCE,
    });

    return refreshTokenSchema.parse(decoded);
  } catch {
    throw new ApiError(401, AUTH_MESSAGES.INVALID_REFRESH_TOKEN);
  }
};

// ========================================
// HASH TOKEN
// ========================================

export const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
