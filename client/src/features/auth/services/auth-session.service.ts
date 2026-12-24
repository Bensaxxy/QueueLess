import axios from "axios";

import { queryClient } from "../../../lib/query-client";

import { ANALYTICS_QUERY_KEYS } from "../../analytics/constants/analytics.constants";

import { clearAllAnalyticsRefreshStates } from "../../analytics/hooks/useAnalyticsRefresh";

import { clearAllAnalyticsRateLimits } from "../../analytics/utils/analytics-rate-limit.utils";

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
  RegisterResponse,
} from "../types/auth.types";
import { changeAccountPassword } from "../../account/services/password.service";

import type { ChangePasswordPayload } from "../../account/types/password.types";

let initializationPromise: Promise<void> | null = null;

// Prevent outdated initialization responses
// from overwriting newer authentication state.

let authRevision = 0;

// ========================================
// CLEAR AUTHENTICATION STATE
// ========================================

const clearAuthenticatedQueryState = async (): Promise<void> => {
  await queryClient.cancelQueries({
    queryKey: ANALYTICS_QUERY_KEYS.all,
  });

  queryClient.removeQueries({
    queryKey: ANALYTICS_QUERY_KEYS.all,
  });

  clearAllAnalyticsRateLimits();

  clearAllAnalyticsRefreshStates();

  await queryClient.cancelQueries();

  queryClient.getQueryCache().clear();
};

export const clearAuthSession = async (): Promise<void> => {
  authRevision += 1;

  useAuthStore.getState().clearAuth();

  await clearAuthenticatedQueryState();
};

// ========================================
// ACCEPT AUTHENTICATED USER
// ========================================

const acceptAuthenticatedUser = async (user: AuthUser): Promise<void> => {
  authRevision += 1;

  await clearAuthenticatedQueryState();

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
        await clearAuthSession();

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

  await clearAuthenticatedQueryState();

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

    await acceptAuthenticatedUser(user);

    publishAuthEvent("SIGNED_IN");

    return user;
  });
};

// ========================================
// REGISTRATION
// ========================================

export const signUp = async (
  credentials: RegisterCredentials,
): Promise<RegisterResponse> => {
  return registerAccount(credentials);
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

    await clearAuthSession();

    publishAuthEvent("SIGNED_OUT");
  });
};

export const changePasswordAndSignOut = async (
  payload: ChangePasswordPayload,
) => {
  const expectedUserId = useAuthStore.getState().user?.id;

  if (!expectedUserId) {
    throw new Error("Authentication required.");
  }

  return withAuthLock(async () => {
    try {
      const authState = useAuthStore.getState();

      if (
        authState.status !== "authenticated" ||
        authState.user?.id !== expectedUserId
      ) {
        throw new Error("Your account session has changed.");
      }

      await refreshWithinAuthLock();

      const currentUser = await getCurrentUser();

      if (currentUser.id !== expectedUserId) {
        throw new Error("Your account session has changed. Please try again.");
      }

      const result = await changeAccountPassword(payload);

      advanceRefreshVersion();

      await clearAuthSession();

      publishAuthEvent("SIGNED_OUT");

      return result;
    } catch (error) {
      const normalizedError = getApiError(error);

      if (
        normalizedError.statusCode === 401 ||
        normalizedError.statusCode === 403
      ) {
        advanceRefreshVersion();

        await clearAuthSession();

        publishAuthEvent("SESSION_EXPIRED");
      }

      throw error;
    }
  });
};
