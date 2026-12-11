import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

import { env } from "../config/env";

import { getRefreshVersion, refreshAccessToken } from "./refresh.service";

import { emitSessionExpired } from "./auth-events";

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
    config._refreshVersion = getRefreshVersion();

    return config;
  },

  (error: AxiosError) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as AuthRequestConfig | undefined;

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
