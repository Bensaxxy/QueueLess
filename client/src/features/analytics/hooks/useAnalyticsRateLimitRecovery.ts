import { useEffect, useSyncExternalStore } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { useNetworkStatus } from "../../../hooks/useNetworkStatus";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import {
  clearExpiredAnalyticsRateLimit,
  getAnalyticsRateLimitUntil,
  subscribeAnalyticsRateLimit,
} from "../utils/analytics-rate-limit.utils";

const MAX_TIMEOUT_MS = 2_147_483_647;

export const useAnalyticsRateLimitRecovery = (businessId: string) => {
  const queryClient = useQueryClient();

  const { isOnline } = useNetworkStatus();

  const rateLimitUntil = useSyncExternalStore(
    subscribeAnalyticsRateLimit,
    () => getAnalyticsRateLimitUntil(businessId) ?? 0,
    () => 0,
  );

  useEffect(() => {
    if (!businessId || !isOnline || !rateLimitUntil) {
      return;
    }

    const session = captureSession();

    if (!session) {
      return;
    }

    let disposed = false;

    let timeout: ReturnType<typeof setTimeout> | undefined;

    const recover = () => {
      if (disposed || !isCurrentSession(session.identity)) {
        return;
      }

      const remaining = rateLimitUntil - Date.now();

      if (remaining > 0) {
        timeout = setTimeout(
          recover,
          Math.min(remaining + 250, MAX_TIMEOUT_MS),
        );

        return;
      }

      const cleared = clearExpiredAnalyticsRateLimit(businessId);

      if (!cleared || disposed || !isCurrentSession(session.identity)) {
        return;
      }

      void queryClient
        .invalidateQueries(
          {
            queryKey: ANALYTICS_QUERY_KEYS.business(businessId),
            refetchType: "active",
            predicate: (query) => {
              if (query.state.fetchStatus !== "idle") {
                return false;
              }

              const error = query.state.error;

              if (!error) {
                return false;
              }

              if (
                error instanceof Error &&
                error.name === "AnalyticsRateLimitCooldownError"
              ) {
                return true;
              }

              const status = (
                error as {
                  response?: {
                    status?: number;
                  };
                }
              )?.response?.status;

              return status === 429;
            },
          },
          {
            cancelRefetch: false,
          },
        )
        .catch(() => {
          // Individual queries retain their own error states.
        });
    };

    recover();

    return () => {
      disposed = true;

      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
    };
  }, [businessId, isOnline, rateLimitUntil, queryClient]);
};
