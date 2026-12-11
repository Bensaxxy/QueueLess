import type { Request, Response, NextFunction } from "express";

import { ApiError } from "../utils/api-error";

import { verifyAccessToken } from "../utils/token";

import {
  findSessionById,
  revokeSession,
} from "../modules/sessions/session.service";

import { findUserById } from "../modules/users/user.service";

import {
  AUTH_COOKIES,
  AUTH_MESSAGES,
  SESSION_REVOCATION_REASONS,
} from "../modules/auth/auth.constants";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // ========================================
    // EXTRACT ACCESS TOKEN
    // ========================================

    const accessToken = req.cookies?.[AUTH_COOKIES.ACCESS_TOKEN];

    if (typeof accessToken !== "string" || !accessToken) {
      throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
    }

    // ========================================
    // VERIFY ACCESS TOKEN
    // ========================================

    const payload = verifyAccessToken(accessToken);

    // ========================================
    // VERIFY SESSION AND USER
    // ========================================

    const [session, user] = await Promise.all([
      findSessionById(payload.sessionId),

      findUserById(payload.sub),
    ]);

    if (!session || session.userId.toString() !== payload.sub) {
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
      throw new ApiError(401, AUTH_MESSAGES.SESSION_EXPIRED);
    }

    // ========================================
    // VERIFY USER ACCOUNT
    // ========================================

    if (!user) {
      await revokeSession(
        payload.sessionId,
        SESSION_REVOCATION_REASONS.ACCOUNT_NOT_FOUND,
      );

      throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
    }

    if (!user.isActive) {
      await revokeSession(
        payload.sessionId,
        SESSION_REVOCATION_REASONS.ACCOUNT_DISABLED,
      );

      throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
    }

    // ========================================
    // ATTACH AUTHENTICATED USER
    // ========================================

    req.user = {
      userId: user._id.toString(),

      sessionId: session._id.toString(),

      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};
