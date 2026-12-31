import type { Request, Response } from "express";

import {
  registerUser,
  loginUser,
  refreshUserSession,
  getCurrentUser,
  logoutUser,
  logoutAllDevices,
} from "./auth.service";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type { SessionMetadata } from "./auth.types";

import { AUTH_COOKIES, AUTH_MESSAGES } from "./auth.constants";

import { setAuthCookies, clearAuthCookies } from "../../utils/cookie";

import { requestEmailVerification } from "../email-verification/email-verification.service";

import { ApiError } from "../../utils/api-error";
import { ApiResponse } from "../../utils/api-response";
import { generateAccessToken } from "../../utils/token";
import { previewTeamInvitation } from "../team/team.service";

// ========================================
// SESSION METADATA
// ========================================

const getSessionMetadata = (req: Request): SessionMetadata => {
  return {
    ipAddress: req.ip?.slice(0, 100),

    userAgent: req.get("user-agent")?.slice(0, 1000),
  };
};

// ========================================
// ACCESS TOKEN
// ========================================

const getAccessToken = (req: Request): string | undefined => {
  const token = req.cookies?.[AUTH_COOKIES.ACCESS_TOKEN];

  return typeof token === "string" ? token : undefined;
};

// ========================================
// REFRESH TOKEN
// ========================================

const getRefreshToken = (req: Request): string | undefined => {
  const token = req.cookies?.[AUTH_COOKIES.REFRESH_TOKEN];

  return typeof token === "string" ? token : undefined;
};

// ========================================
// REGISTER
// ========================================

export const register = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const input = req.body as RegisterInput;

  if (input.invitationToken) {
    const invitation = await previewTeamInvitation(input.invitationToken);
    if (invitation.email.trim().toLowerCase() !== input.email.trim().toLowerCase()) {
      throw new ApiError(403, "Register with the email address that received this invitation.", [], "TEAM_INVITATION_EMAIL_MISMATCH");
    }
  }

  const { invitationToken, ...registrationInput } = input;
  const result = await registerUser(registrationInput);

  let verificationEmailSent = false;

  try {
    const verificationResult = await requestEmailVerification(result.user.id, invitationToken);

    verificationEmailSent = !verificationResult.alreadyVerified;
  } catch {
    console.error("Automatic verification email could not be sent");
  }

  // Registration does not create a session.
  // Do not call setAuthCookies here.

  res.status(201).json(
    new ApiResponse(
      201,

      AUTH_MESSAGES.REGISTRATION_SUCCESS,

      {
        user: result.user,

        requiresEmailVerification: true,

        verificationEmailSent,
      },
    ),
  );
};

// ========================================
// LOGIN
// ========================================

export const login = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const input = req.body as LoginInput;

  const result = await loginUser(
    input,

    getSessionMetadata(req),
  );

  // Authentication cookies are only
  // issued after successful login.

  setAuthCookies(
    res,

    result.tokens,

    result.refreshMaxAge,
  );

  res.status(200).json(
    new ApiResponse(
      200,

      "Login successful",

      {
        user: result.user,
      },
    ),
  );
};

// ========================================
// REFRESH
// ========================================

export const refresh = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  try {
    const refreshToken = getRefreshToken(req);

    if (!refreshToken) {
      throw new ApiError(401, AUTH_MESSAGES.REFRESH_TOKEN_REQUIRED);
    }

    const result = await refreshUserSession(refreshToken);

    setAuthCookies(
      res,

      result.tokens,

      result.refreshMaxAge,
    );

    res.status(200).json(
      new ApiResponse(
        200,

        "Authentication tokens refreshed successfully",

        {
          user: result.user,
        },
      ),
    );
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      clearAuthCookies(res);
    }

    throw error;
  }
};

// ========================================
// CURRENT USER
// ========================================

export const me = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  if (!req.user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  const user = await getCurrentUser(req.user.userId);

  res.status(200).json(
    new ApiResponse(
      200,

      "User profile retrieved successfully",

      {
        user,
      },
    ),
  );
};

export const realtimeToken = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(
    new ApiResponse(200, "Real-time access token created.", {
      accessToken: generateAccessToken(
        req.user.userId,
        req.user.sessionId,
        req.user.role,
      ),
    }),
  );
};

// ========================================
// LOGOUT
// ========================================

export const logout = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  await logoutUser({
    accessToken: getAccessToken(req),

    refreshToken: getRefreshToken(req),
  });

  clearAuthCookies(res);

  res.status(200).json(
    new ApiResponse(
      200,

      "Logged out successfully",

      null,
    ),
  );
};

// ========================================
// LOGOUT ALL DEVICES
// ========================================

export const logoutAll = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  if (!req.user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  await logoutAllDevices(req.user.userId);

  clearAuthCookies(res);

  res.status(200).json(
    new ApiResponse(
      200,

      "Logged out from all devices successfully",

      null,
    ),
  );
};
