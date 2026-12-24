import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { ANALYTICS_UI_CONFIG } from "../constants/analytics-ui.constants";

import {
  getAnalyticsRateLimitRemaining,
  getAnalyticsRateLimitUntil,
  subscribeAnalyticsRateLimit,
} from "../utils/analytics-rate-limit.utils";

import { useAnalyticsRequestStatus } from "./useAnalyticsRequestStatus";

export type AnalyticsRefreshResult =
  | "refreshed"
  | "unavailable"
  | "offline"
  | "busy"
  | "cooldown"
  | "failed";

interface RefreshState {
  isRefreshing: boolean;

  lastAttemptAt: number;

  lastRefreshedAt: number | null;
}

const EMPTY_REFRESH_STATE: RefreshState = {
  isRefreshing: false,
  lastAttemptAt: 0,
  lastRefreshedAt: null,
};

const refreshStates = new Map<string, RefreshState>();

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const getRefreshState = (businessId: string): RefreshState => {
  return refreshStates.get(businessId) ?? EMPTY_REFRESH_STATE;
};

const updateRefreshState = (
  businessId: string,
  updates: Partial<RefreshState>,
): void => {
  refreshStates.set(businessId, {
    ...getRefreshState(businessId),
    ...updates,
  });

  listeners.forEach((listener) => listener());
};

export const clearAllAnalyticsRefreshStates = (): void => {
  refreshStates.clear();

  listeners.forEach((listener) => listener());
};

export const useAnalyticsRefresh = (businessId: string | null | undefined) => {
  const id = businessId ?? "";

  const queryClient = useQueryClient();

  const requestStatus = useAnalyticsRequestStatus(id);

  const state = useSyncExternalStore(
    subscribe,
    () => getRefreshState(id),
    () => EMPTY_REFRESH_STATE,
  );

  const rateLimitUntil = useSyncExternalStore(
    subscribeAnalyticsRateLimit,
    () => getAnalyticsRateLimitUntil(id),
    () => 0,
  );

  const [now, setNow] = useState(() => Date.now());

  const manualCooldownUntil =
    state.lastAttemptAt + ANALYTICS_UI_CONFIG.MANUAL_REFRESH_COOLDOWN_MS;

  const cooldownUntil = Math.max(manualCooldownUntil, rateLimitUntil);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) {
      return;
    }

    const interval = window.setInterval(() => {
      const currentTime = Date.now();

      setNow(currentTime);

      if (currentTime >= cooldownUntil) {
        window.clearInterval(interval);
      }
    }, ANALYTICS_UI_CONFIG.STATUS_UPDATE_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [cooldownUntil]);

  const remainingCooldownMs = Math.max(0, cooldownUntil - now);

  const refreshAnalytics =
    useCallback(async (): Promise<AnalyticsRefreshResult> => {
      const session = captureSession();

      if (!session) {
        return "unavailable";
      }

      if (!id) {
        return "unavailable";
      }

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return "offline";
      }

      const currentState = getRefreshState(id);

      if (currentState.isRefreshing) {
        return "busy";
      }

      const manualRemaining =
        currentState.lastAttemptAt +
        ANALYTICS_UI_CONFIG.MANUAL_REFRESH_COOLDOWN_MS -
        Date.now();

      if (manualRemaining > 0 || getAnalyticsRateLimitRemaining(id) > 0) {
        return "cooldown";
      }

      const activeQueries = queryClient
        .getQueryCache()
        .findAll({
          queryKey: ANALYTICS_QUERY_KEYS.business(id),

          type: "active",
        })
        .filter((query) => !query.isDisabled());

      if (activeQueries.length === 0) {
        return "unavailable";
      }

      if (activeQueries.some((query) => query.state.fetchStatus !== "idle")) {
        return "busy";
      }

      if (!isCurrentSession(session.identity)) {
        return "unavailable";
      }

      updateRefreshState(id, {
        isRefreshing: true,
        lastAttemptAt: Date.now(),
      });

      try {
        await queryClient.invalidateQueries(
          {
            queryKey: ANALYTICS_QUERY_KEYS.business(id),

            refetchType: "active",
          },
          {
            cancelRefetch: false,
            throwOnError: true,
          },
        );

        if (!isCurrentSession(session.identity)) {
          return "unavailable";
        }

        updateRefreshState(id, {
          lastRefreshedAt: Date.now(),
        });

        return "refreshed";
      } catch {
        return isCurrentSession(session.identity)
          ? "failed"
          : "unavailable";
      } finally {
        if (isCurrentSession(session.identity)) {
          updateRefreshState(id, {
            isRefreshing: false,
          });
        }
      }
    }, [id, queryClient]);

  const invalidateAnalytics = useCallback(async () => {
    if (!id) {
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: ANALYTICS_QUERY_KEYS.business(id),

      refetchType: "none",
    });
  }, [id, queryClient]);

  const cancelAnalyticsRequests = useCallback(async () => {
    if (!id) {
      return;
    }

    await queryClient.cancelQueries({
      queryKey: ANALYTICS_QUERY_KEYS.business(id),
    });
  }, [id, queryClient]);

  return {
    isRefreshing: state.isRefreshing,

    lastRefreshedAt: state.lastRefreshedAt,

    remainingCooldownMs,

    remainingCooldownSeconds: Math.ceil(remainingCooldownMs / 1_000),

    canRefresh:
      Boolean(id) &&
      requestStatus.isOnline &&
      !requestStatus.isFetching &&
      !state.isRefreshing &&
      remainingCooldownMs === 0,

    refreshAnalytics,

    invalidateAnalytics,

    cancelAnalyticsRequests,
  };
};
