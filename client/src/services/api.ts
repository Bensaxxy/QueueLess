import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { env } from "../config/env";

import { getRefreshVersion, refreshAccessToken } from "./refresh.service";

import { emitSessionExpired } from "./auth-events";

import {
  guardSessionRequest,
  guardSessionResponse,
} from "../lib/session/session-request";

import {
  assertCurrentSession,
  getSessionIdentity,
  isSessionEndedError,
} from "../lib/session/session-manager";

interface AuthRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;

  _refreshVersion?: number;
}

const api = axios.create({
  baseURL: env.API_URL,

  withCredentials: true,

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

const excludedAuthEndpoints = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/logout-all",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/resend-verification",
]);

const unauthenticatedEndpoints = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/resend-verification",
]);

const isExcludedEndpoint = (config: AuthRequestConfig): boolean => {
  const pathname = new URL(
    config.url ?? "",
    "http://localhost",
  ).pathname.replace(/\/+$/, "");

  return [...excludedAuthEndpoints].some(
    (endpoint) => pathname === endpoint || pathname.endsWith(endpoint),
  );
};

api.interceptors.request.use(
  (config: AuthRequestConfig) => {
    try {
      const businessId = localStorage.getItem("queueless.activeBusinessId");
      if (businessId) config.headers.set("X-Business-ID", businessId);
      else config.headers.delete("X-Business-ID");
    } catch {
      config.headers.delete("X-Business-ID");
    }
    const pathname = new URL(
      config.url ?? "",
      "http://localhost",
    ).pathname.replace(/\/+$/, "");

    if (
      unauthenticatedEndpoints.has(pathname) ||
      (pathname.endsWith("/auth/me") && !getSessionIdentity())
    ) {
      config.skipSessionGuard = true;
    }

    guardSessionRequest(config);

    config._refreshVersion = getRefreshVersion();

    return config;
  },

  (error: AxiosError) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => guardSessionResponse(response),

  async (error: AxiosError) => {
    if (isSessionEndedError(error)) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as AuthRequestConfig | undefined;

    if (originalRequest?.sessionIdentity) {
      assertCurrentSession(originalRequest.sessionIdentity);
    }

    if (!originalRequest || isExcludedEndpoint(originalRequest)) {
      return Promise.reject(error);
    }

    const statusCode = error.response?.status;

    const pathname = new URL(
      originalRequest.url ?? "",
      "http://localhost",
    ).pathname.replace(/\/+$/, "");

    // A forbidden response from /auth/me
    // means the account cannot be used.

    if (statusCode === 403 && pathname.endsWith("/auth/me")) {
      emitSessionExpired();

      return Promise.reject(error);
    }

    if (statusCode !== 401) {
      return Promise.reject(error);
    }

    // Do not retry a request more than once.

    if (originalRequest._retry) {
      emitSessionExpired();

      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const requestVersion = originalRequest._refreshVersion ?? 0;

      if (requestVersion === getRefreshVersion()) {
        await refreshAccessToken();
      }

      return api(originalRequest);
    } catch (refreshError) {
      if (axios.isAxiosError(refreshError)) {
        const refreshStatus = refreshError.response?.status;

        if (refreshStatus === 401 || refreshStatus === 403) {
          emitSessionExpired();
        }
      }

      // Network failures and server errors
      // should not automatically log users out.

      return Promise.reject(refreshError);
    }
  },
);

export default api;
