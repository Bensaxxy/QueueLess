import {
  useCallback,
  useEffect,
  useRef,
} from "react";

import {
  useQueryClient,
} from "@tanstack/react-query";

import {
  getSessionIdentity,
  startSession,
} from "../lib/session/session-manager";

import {
  cleanupAuthenticatedSession,
  waitForSessionCleanup,
} from "../lib/session/session-cleanup";

import {
  broadcastSessionEnded,
  subscribeToSessionEvents,
} from "../lib/session/session-channel";

import type {
  SessionEndReason,
} from "../lib/session/session.types";

interface UseSessionLifecycleOptions {
  clearAuthentication: () => void;
}

interface EndSessionOptions {
  broadcast?: boolean;
}

export const useSessionLifecycle = ({
  clearAuthentication,
}: UseSessionLifecycleOptions) => {
  const queryClient = useQueryClient();

  const clearAuthenticationRef =
    useRef(clearAuthentication);

  useEffect(() => {
    clearAuthenticationRef.current =
      clearAuthentication;
  }, [clearAuthentication]);

  const beginSession = useCallback(
    async (userId: string) => {
      await waitForSessionCleanup();

      const previous =
        getSessionIdentity();

      if (
        previous &&
        previous.userId !== userId
      ) {
        await cleanupAuthenticatedSession(
          queryClient,
          "account_changed",
        );
      }

      return startSession(userId);
    },
    [queryClient],
  );

  const endSession = useCallback(
    async (
      reason: SessionEndReason,

      options: EndSessionOptions = {},
    ): Promise<void> => {
      const identity =
        getSessionIdentity();

      const cleanup =
        cleanupAuthenticatedSession(
          queryClient,
          reason,
        );

      // Immediately remove access to
      // authenticated application screens.

      clearAuthenticationRef.current();

      if (
        identity &&
        options.broadcast !== false
      ) {
        broadcastSessionEnded({
          userId: identity.userId,

          reason,

          occurredAt: Date.now(),
        });
      }

      await cleanup;
    },
    [queryClient],
  );

  useEffect(() => {
    return subscribeToSessionEvents(
      (event) => {
        const identity =
          getSessionIdentity();

        if (
          !identity ||
          identity.userId !== event.userId
        ) {
          return;
        }

        void endSession(
          "remote_logout",
          {
            broadcast: false,
          },
        );
      },
    );
  }, [endSession]);

  return {
    beginSession,
    endSession,
  };
};