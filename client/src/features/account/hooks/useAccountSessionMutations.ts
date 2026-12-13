import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "../../auth/stores/auth.store";

import type { ApiResponse } from "../../../types/api.types";

import {
  revokeAccountSession,
  revokeOtherAccountSessions,
} from "../services/account-session.service";

import { ACCOUNT_SESSION_QUERY_KEYS } from "../constants/account-session.constants";

import type { AccountSessionListResponse } from "../types/account-session.types";
import { withAuthLock } from "../../../services/auth-lock";
import {
  authHttpClient,
  refreshWithinAuthLock,
} from "../../../services/refresh.service";

const runSessionMutation = async <T>(
  expectedUserId: string | undefined,

  operation: () => Promise<T>,
): Promise<T> => {
  return withAuthLock(async () => {
    const authState = useAuthStore.getState();

    if (
      !expectedUserId ||
      authState.status !== "authenticated" ||
      authState.user?.id !== expectedUserId
    ) {
      throw new Error("Your account session has changed.");
    }

    await refreshWithinAuthLock();

    const response = await authHttpClient.get<
      ApiResponse<{
        user: {
          id: string;
        };
      }>
    >("/auth/me");

    if (response.data.data.user.id !== expectedUserId) {
      throw new Error("Your account session has changed. Please try again.");
    }

    return operation();
  });
};

const useSessionCache = () => {
  const queryClient = useQueryClient();

  const userId = useAuthStore((state) => state.user?.id);

  const queryKey = ACCOUNT_SESSION_QUERY_KEYS.list(userId);

  const isSameAccount = () =>
    Boolean(
      userId &&
      useAuthStore.getState().status === "authenticated" &&
      useAuthStore.getState().user?.id === userId,
    );

  const removeSessionsFromCache = async (
    shouldRemove: (
      session: AccountSessionListResponse["sessions"][number],
    ) => boolean,
  ) => {
    if (!isSameAccount()) {
      return;
    }

    await queryClient.cancelQueries({
      queryKey,
    });

    if (!isSameAccount()) {
      return;
    }

    queryClient.setQueryData<AccountSessionListResponse>(
      queryKey,
      (previous) => {
        if (!previous) {
          return previous;
        }

        const sessions = previous.sessions.filter(
          (session) => !shouldRemove(session),
        );

        return {
          sessions,

          summary: {
            total: sessions.length,

            otherSessions: sessions.filter((session) => !session.isCurrent)
              .length,
          },
        };
      },
    );

    await queryClient.invalidateQueries({
      queryKey,
    });
  };

  return {
    userId,

    removeSessionsFromCache,
  };
};

export const useRevokeAccountSession = () => {
  const { userId, removeSessionsFromCache } = useSessionCache();

  return useMutation({
    mutationFn: (sessionId: string) =>
      runSessionMutation(
        userId,

        () => revokeAccountSession(sessionId),
      ),

    retry: false,

    onSuccess: async (result) => {
      await removeSessionsFromCache(
        (session) => session.id === result.sessionId,
      );
    },
  });
};

export const useRevokeOtherSessions = () => {
  const { userId, removeSessionsFromCache } = useSessionCache();

  return useMutation({
    mutationFn: () =>
      runSessionMutation(
        userId,

        revokeOtherAccountSessions,
      ),

    retry: false,

    onSuccess: async () => {
      await removeSessionsFromCache((session) => !session.isCurrent);
    },
  });
};
