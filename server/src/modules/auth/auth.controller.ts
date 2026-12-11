import type { Request, Response } from "express";

import {
  registerUser,
  loginUser,
  refreshUserSession,
  logoutUser,
  getCurrentUser,
  logoutAllDevices,
} from "./auth.service";

import { setAuthCookies, clearAuthCookies } from "../../utils/cookie";

import { ApiResponse } from "../../utils/api-response";

import { ApiError } from "../../utils/api-error";

import { AUTH_COOKIES, AUTH_MESSAGES } from "./auth.constants";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type { SessionMetadata } from "./auth.types";

// ========================================
// REQUEST UTILITIES
// ========================================

const getSessionMetadata = (req: Request): SessionMetadata => {
  return {
    ipAddress: req.ip?.slice(0, 100),

    userAgent: req.get("user-agent")?.slice(0, 1000),
  };
};

const getRefreshToken = (req: Request): string | undefined => {
  const token = req.cookies?.[AUTH_COOKIES.REFRESH_TOKEN];

  return typeof token === "string" ? token : undefined;
};

const getAccessToken = (req: Request): string | undefined => {
  const token = req.cookies?.[AUTH_COOKIES.ACCESS_TOKEN];

  return typeof token === "string" ? token : undefined;
};

// ========================================
// REGISTER
// ========================================

export const register = async (req: Request, res: Response): Promise<void> => {
  const input = req.body as RegisterInput;

  const result = await registerUser(input, getSessionMetadata(req));

  setAuthCookies(res, result.tokens, result.refreshMaxAge);

  res.setHeader("Cache-Control", "no-store");

  res.status(201).json(
    new ApiResponse(201, "Account created successfully", {
      user: result.user,
    }),
  );
};

// ========================================
// LOGIN
// ========================================

export const login = async (req: Request, res: Response): Promise<void> => {
  const input = req.body as LoginInput;

  const result = await loginUser(input, getSessionMetadata(req));

  setAuthCookies(res, result.tokens, result.refreshMaxAge);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json(
    new ApiResponse(200, "Login successful", {
      user: result.user,
    }),
  );
};

// ========================================
// REFRESH TOKENS
// ========================================

export const refresh = async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  try {
    const refreshToken = getRefreshToken(req);

    if (!refreshToken) {
      throw new ApiError(401, AUTH_MESSAGES.REFRESH_TOKEN_REQUIRED);
    }

    const result = await refreshUserSession(refreshToken);

    setAuthCookies(res, result.tokens, result.refreshMaxAge);

    res.status(200).json(
      new ApiResponse(200, "Authentication tokens refreshed successfully", {
        user: result.user,
      }),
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
// GET CURRENT USER
// ========================================

export const me = async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  if (!req.user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  const user = await getCurrentUser(req.user.userId);

  res.status(200).json(
    new ApiResponse(200, "User profile retrieved successfully", {
      user,
    }),
  );
};

// ========================================
// LOGOUT CURRENT DEVICE
// ========================================

export const logout = async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  await logoutUser({
    accessToken: getAccessToken(req),

    refreshToken: getRefreshToken(req),
  });

  clearAuthCookies(res);

  res.status(200).json(new ApiResponse(200, "Logged out successfully", null));
};

// ========================================
// LOGOUT ALL DEVICES
// ========================================

export const logoutAll = async (req: Request, res: Response): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  if (!req.user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  await logoutAllDevices(req.user.userId);

  clearAuthCookies(res);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Logged out from all devices successfully", null),
    );
};
