import { useCallback, useEffect, useRef, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsCooldownRemaining } from "../utils/analytics-query.utils";

import { isAnalyticsOffline } from "../utils/analytics-error.utils";

// --------------------------------------------------
// Manual refresh configuration
// --------------------------------------------------

const MANUAL_REFRESH_COOLDOWN_MS = 10_000;

// --------------------------------------------------
// Refresh result
// --------------------------------------------------

export type AnalyticsRefreshResult =
  | "refreshed"
  | "unavailable"
  | "offline"
  | "busy"
  | "cooldown"
  | "failed";

// --------------------------------------------------
// Analytics refresh hook
// --------------------------------------------------

export const useAnalyticsRefresh = (businessId: string | null | undefined) => {
  const queryClient = useQueryClient();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [remainingCooldownMs, setRemainingCooldownMs] = useState(0);

  const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(null);

  const refreshLock = useRef(false);

  const lastAttemptAt = useRef(0);

  const mountedRef = useRef(true);

  // ------------------------------------------------
  // Track component lifecycle
  // ------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ------------------------------------------------
  // Calculate remaining cooldown
  // ------------------------------------------------

  const getRemainingCooldown = useCallback(() => {
    if (!businessId) {
      return 0;
    }

    const manualCooldown = Math.max(
      lastAttemptAt.current + MANUAL_REFRESH_COOLDOWN_MS - Date.now(),

      0,
    );

    const queries = queryClient.getQueryCache().findAll({
      queryKey: ANALYTICS_QUERY_KEYS.business(businessId),
    });

    const rateLimitCooldown = queries.reduce(
      (maximum, query) =>
        Math.max(
          maximum,

          getAnalyticsCooldownRemaining(
            query.state.error,

            query.state.errorUpdatedAt,
          ),
        ),

      0,
    );

    return Math.max(
      manualCooldown,

      rateLimitCooldown,
    );
  }, [businessId, queryClient]);

  // ------------------------------------------------
  // Update cooldown state
  // ------------------------------------------------

  useEffect(() => {
    const updateCooldown = () => {
      setRemainingCooldownMs(getRemainingCooldown());
    };

    updateCooldown();

    const unsubscribe = queryClient.getQueryCache().subscribe(updateCooldown);

    const intervalId = window.setInterval(
      updateCooldown,

      1000,
    );

    return () => {
      unsubscribe();

      window.clearInterval(intervalId);
    };
  }, [getRemainingCooldown, queryClient]);

  // ------------------------------------------------
  // Reset display state when business changes
  // ------------------------------------------------

  useEffect(() => {
    lastAttemptAt.current = 0;

    setLastRefreshedAt(null);
  }, [businessId]);

  // ------------------------------------------------
  // Refresh active business analytics
  // ------------------------------------------------

  const refreshAnalytics =
    useCallback(async (): Promise<AnalyticsRefreshResult> => {
      if (!businessId) {
        return "unavailable";
      }

      if (isAnalyticsOffline()) {
        return "offline";
      }

      if (refreshLock.current) {
        return "busy";
      }

      const remaining = getRemainingCooldown();

      if (remaining > 0) {
        setRemainingCooldownMs(remaining);

        return "cooldown";
      }

      const businessQueryKey = ANALYTICS_QUERY_KEYS.business(businessId);

      const activeQueries = queryClient.getQueryCache().findAll({
        queryKey: businessQueryKey,

        type: "active",
      });

      if (activeQueries.length === 0) {
        return "unavailable";
      }

      // Avoid interrupting an existing refresh.

      const hasFetchingQuery = activeQueries.some(
        (query) => query.state.fetchStatus !== "idle",
      );

      if (hasFetchingQuery) {
        return "busy";
      }

      refreshLock.current = true;

      lastAttemptAt.current = Date.now();

      setIsRefreshing(true);

      setRemainingCooldownMs(MANUAL_REFRESH_COOLDOWN_MS);

      try {
        await queryClient.invalidateQueries(
          {
            queryKey: businessQueryKey,

            refetchType: "active",
          },

          {
            cancelRefetch: false,

            throwOnError: true,
          },
        );

        if (mountedRef.current) {
          setLastRefreshedAt(Date.now());
        }

        return "refreshed";
      } catch {
        return "failed";
      } finally {
        refreshLock.current = false;

        if (mountedRef.current) {
          setIsRefreshing(false);

          setRemainingCooldownMs(getRemainingCooldown());
        }
      }
    }, [businessId, queryClient, getRemainingCooldown]);

  // ------------------------------------------------
  // Mark business analytics as stale
  // ------------------------------------------------

  const invalidateAnalytics = useCallback(async (): Promise<void> => {
    if (!businessId) {
      return;
    }

    await queryClient.invalidateQueries({
      queryKey: ANALYTICS_QUERY_KEYS.business(businessId),

      refetchType: "none",
    });
  }, [businessId, queryClient]);

  // ------------------------------------------------
  // Cancel business analytics requests
  // ------------------------------------------------

  const cancelAnalyticsRequests = useCallback(async (): Promise<void> => {
    if (!businessId) {
      return;
    }

    await queryClient.cancelQueries({
      queryKey: ANALYTICS_QUERY_KEYS.business(businessId),
    });
  }, [businessId, queryClient]);

  return {
    isRefreshing,

    remainingCooldownMs,

    remainingCooldownSeconds: Math.ceil(remainingCooldownMs / 1000),

    lastRefreshedAt,

    canRefresh:
      Boolean(businessId) && !isRefreshing && remainingCooldownMs === 0,

    refreshAnalytics,

    invalidateAnalytics,

    cancelAnalyticsRequests,
  };
};
