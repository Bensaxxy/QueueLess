import axios from "axios";

import { env } from "../config/env";

import { withAuthLock } from "./auth-lock";

export const authHttpClient = axios.create({
  baseURL: env.API_URL,

  withCredentials: true,

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<void> | null = null;

let refreshVersion = 0;

export const getRefreshVersion = (): number => {
  return refreshVersion;
};

export const advanceRefreshVersion = (): void => {
  refreshVersion += 1;
};

const hasValidAccessToken = async (): Promise<boolean> => {
  try {
    await authHttpClient.get("/auth/me");

    return true;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return false;
    }

    throw error;
  }
};

export const refreshWithinAuthLock = async (): Promise<void> => {
  const isAccessTokenValid = await hasValidAccessToken();

  if (!isAccessTokenValid) {
    await authHttpClient.post("/auth/refresh");
  }

  advanceRefreshVersion();
};

export const refreshAccessToken = (): Promise<void> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const pendingRefresh = withAuthLock(refreshWithinAuthLock).finally(() => {
    refreshPromise = null;
  });

  refreshPromise = pendingRefresh;

  return pendingRefresh;
};
