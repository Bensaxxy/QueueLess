import type { Request, Response, NextFunction } from "express";

import {
  AUTH_COOKIES,
  AUTH_MESSAGES,
  AUTH_ERROR_CODES,
  SESSION_REVOCATION_REASONS,
} from "../modules/auth/auth.constants";

import {
  findSessionById,
  revokeSession,
  revokeAllUserSessions,
} from "../modules/sessions/session.service";

import { findUserById } from "../modules/users/user.service";

import { verifyAccessToken } from "../utils/token";

import { ApiError } from "../utils/api-error";

import { clearAuthCookies } from "../utils/cookie";

export const authenticate = async (
  req: Request,

  res: Response,

  next: NextFunction,
): Promise<void> => {
  try {
    const accessToken = req.cookies?.[AUTH_COOKIES.ACCESS_TOKEN];

    if (typeof accessToken !== "string" || !accessToken) {
      throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
    }

    const payload = verifyAccessToken(accessToken);

    const [session, user] = await Promise.all([
      findSessionById(payload.sessionId),

      findUserById(payload.sub),
    ]);

    // Validate session ownership.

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

    // Validate account existence.

    if (!user) {
      await revokeSession(
        payload.sessionId,
        SESSION_REVOCATION_REASONS.ACCOUNT_NOT_FOUND,
      );

      clearAuthCookies(res);

      throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
    }

    // Validate account status.

    if (!user.isActive) {
      await revokeAllUserSessions(
        user._id.toString(),
        SESSION_REVOCATION_REASONS.ACCOUNT_DISABLED,
      );

      clearAuthCookies(res);

      throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
    }

    // Mandatory email verification.

    if (!user.isEmailVerified) {
      await revokeAllUserSessions(
        user._id.toString(),
        SESSION_REVOCATION_REASONS.EMAIL_NOT_VERIFIED,
      );

      clearAuthCookies(res);

      throw new ApiError(
        403,
        AUTH_MESSAGES.EMAIL_NOT_VERIFIED,
        [],
        AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED,
      );
    }

    // Attach authenticated user.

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
