import axios from "axios";

import { queryClient } from "../../../lib/query-client";

import { getApiError } from "../../../lib/api-error";

import { withAuthLock } from "../../../services/auth-lock";

import { publishAuthEvent } from "../../../services/auth-events";

import {
  authHttpClient,
  advanceRefreshVersion,
  refreshWithinAuthLock,
} from "../../../services/refresh.service";

import { useAuthStore } from "../stores/auth.store";

import { loginAccount, registerAccount, getCurrentUser } from "./auth.service";
import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../../../types/auth.types";

let initializationPromise: Promise<void> | null = null;

// Prevent outdated initialization responses
// from overwriting newer authentication state.

let authRevision = 0;

// ========================================
// CLEAR AUTHENTICATION STATE
// ========================================

export const clearAuthSession = (): void => {
  authRevision += 1;

  useAuthStore.getState().clearAuth();

  void queryClient.cancelQueries();

  queryClient.getQueryCache().clear();
};

// ========================================
// ACCEPT AUTHENTICATED USER
// ========================================

const acceptAuthenticatedUser = (user: AuthUser): void => {
  authRevision += 1;

  void queryClient.cancelQueries();

  queryClient.getQueryCache().clear();

  useAuthStore.getState().setUser(user);
};

// ========================================
// RESTORE SESSION
// ========================================

export const initializeAuth = (): Promise<void> => {
  if (initializationPromise) {
    return initializationPromise;
  }

  const revision = authRevision;

  useAuthStore.getState().setLoading();

  initializationPromise = (async () => {
    try {
      const user = await getCurrentUser();

      if (revision !== authRevision) {
        return;
      }

      useAuthStore.getState().setUser(user);
    } catch (error) {
      if (revision !== authRevision) {
        return;
      }

      const apiError = getApiError(error);

      if (apiError.statusCode === 401 || apiError.statusCode === 403) {
        clearAuthSession();

        return;
      }

      useAuthStore.getState().setError(apiError.message);
    }
  })().finally(() => {
    initializationPromise = null;
  });

  return initializationPromise;
};

// ========================================
// REVALIDATE SESSION
// ========================================

export const revalidateAuth = async (): Promise<void> => {
  authRevision += 1;

  void queryClient.cancelQueries();

  queryClient.getQueryCache().clear();

  // Wait for an older initialization
  // operation before starting a new one.

  if (initializationPromise) {
    await initializationPromise;
  }

  await initializeAuth();
};

// ========================================
// LOGIN
// ========================================

export const signIn = (credentials: LoginCredentials): Promise<AuthUser> => {
  return withAuthLock(async () => {
    const user = await loginAccount(credentials);

    advanceRefreshVersion();

    acceptAuthenticatedUser(user);

    publishAuthEvent("SIGNED_IN");

    return user;
  });
};

// ========================================
// REGISTRATION
// ========================================

export const signUp = (credentials: RegisterCredentials): Promise<AuthUser> => {
  return withAuthLock(async () => {
    const user = await registerAccount(credentials);

    advanceRefreshVersion();

    acceptAuthenticatedUser(user);

    publishAuthEvent("SIGNED_IN");

    return user;
  });
};

// ========================================
// LOGOUT
// ========================================

export const signOut = (allDevices = false): Promise<void> => {
  return withAuthLock(async () => {
    if (allDevices) {
      try {
        await authHttpClient.post("/auth/logout-all");
      } catch (error) {
        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          throw error;
        }

        // We already hold the auth lock.
        // Do not use the normal interceptor.

        await refreshWithinAuthLock();

        await authHttpClient.post("/auth/logout-all");
      }
    } else {
      await authHttpClient.post("/auth/logout");
    }

    advanceRefreshVersion();

    clearAuthSession();

    publishAuthEvent("SIGNED_OUT");
  });
};
