import type { CookieOptions, Response } from "express";

import { env } from "../config/env";
import { durationToMilliseconds } from "./duration";

import { AUTH_COOKIES } from "../modules/auth/auth.constants";

import type { AuthTokens } from "../modules/auth/auth.types";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  // The frontend and API are hosted on different sites in production.
  // Cross-site authentication cookies must use SameSite=None and Secure.
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
};

const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/",
};

const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/api/v1/auth",
};

export const setAuthCookies = (
  res: Response,
  tokens: AuthTokens,
  refreshMaxAge = durationToMilliseconds(env.JWT_REFRESH_EXPIRES_IN),
): void => {
  res.cookie(AUTH_COOKIES.ACCESS_TOKEN, tokens.accessToken, {
    ...accessCookieOptions,
    maxAge: durationToMilliseconds(env.JWT_ACCESS_EXPIRES_IN),
  });

  res.cookie(AUTH_COOKIES.REFRESH_TOKEN, tokens.refreshToken, {
    ...refreshCookieOptions,
    maxAge: refreshMaxAge,
  });
};

export const clearAuthCookies = (res: Response): void => {
  res.clearCookie(AUTH_COOKIES.ACCESS_TOKEN, accessCookieOptions);

  res.clearCookie(AUTH_COOKIES.REFRESH_TOKEN, refreshCookieOptions);
};
