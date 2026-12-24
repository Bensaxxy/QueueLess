import { useEffect, useState, useSyncExternalStore } from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { ANALYTICS_UI_CONFIG } from "../constants/analytics-ui.constants";

import {
  getAnalyticsRateLimitUntil,
  subscribeAnalyticsRateLimit,
} from "../utils/analytics-rate-limit.utils";

import { useAnalyticsConnection } from "./useAnalyticsConnection";

export const useAnalyticsRequestStatus = (businessId: string) => {
  const queryClient = useQueryClient();

  const { isOnline, isOffline } = useAnalyticsConnection();

  const fetchingCount = useIsFetching({
    queryKey: ANALYTICS_QUERY_KEYS.business(businessId),

    type: "active",
  });

  const rateLimitUntil = useSyncExternalStore(
    subscribeAnalyticsRateLimit,

    () => getAnalyticsRateLimitUntil(businessId),

    () => 0,
  );

  const [now, setNow] = useState(() => Date.now());

  const [cacheVersion, setCacheVersion] = useState(0);

  useEffect(() => {
    return queryClient.getQueryCache().subscribe((event) => {
      const queryKey = event.query.queryKey;

      if (queryKey[0] !== "analytics" || queryKey[1] !== businessId) {
        return;
      }

      setCacheVersion((previous) => previous + 1);
    });
  }, [queryClient, businessId]);

  useEffect(() => {
    setNow(Date.now());

    if (rateLimitUntil <= Date.now()) {
      return;
    }

    const interval = window.setInterval(
      () => {
        const currentTime = Date.now();

        setNow(currentTime);

        if (currentTime >= rateLimitUntil) {
          window.clearInterval(interval);
        }
      },

      ANALYTICS_UI_CONFIG.STATUS_UPDATE_INTERVAL_MS,
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [rateLimitUntil]);

  const activeQueries = queryClient.getQueryCache().findAll({
    queryKey: ANALYTICS_QUERY_KEYS.business(businessId),

    type: "active",
  });

  const pausedCount = activeQueries.filter(
    (query) => query.state.fetchStatus === "paused",
  ).length;

  const failedCount = activeQueries.filter(
    (query) => query.state.status === "error",
  ).length;

  const cachedReportCount = activeQueries.filter(
    (query) => query.state.data !== undefined,
  ).length;

  const remainingCooldownMs = Math.max(0, rateLimitUntil - now);

  return {
    cacheVersion,

    isOnline,
    isOffline,

    fetchingCount,

    isFetching: fetchingCount > 0,

    pausedCount,

    failedCount,

    cachedReportCount,

    totalActiveReports: activeQueries.length,

    isRateLimited: remainingCooldownMs > 0,

    remainingCooldownMs,

    remainingCooldownSeconds: Math.ceil(remainingCooldownMs / 1_000),
  };
};
