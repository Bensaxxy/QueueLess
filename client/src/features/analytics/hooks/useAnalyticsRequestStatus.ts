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

  const [cacheSummary, setCacheSummary] = useState(() => {
    const activeQueries = queryClient.getQueryCache().findAll({
      queryKey: ANALYTICS_QUERY_KEYS.business(businessId),
      type: "active",
    });

    return {
      pausedCount: activeQueries.filter(
        (query) => query.state.fetchStatus === "paused",
      ).length,
      failedCount: activeQueries.filter(
        (query) => query.state.status === "error",
      ).length,
      cachedReportCount: activeQueries.filter(
        (query) => query.state.data !== undefined,
      ).length,
      totalActiveReports: activeQueries.length,
    };
  });

  useEffect(() => {
    return queryClient.getQueryCache().subscribe((event) => {
      const queryKey = event.query.queryKey;

      if (queryKey[0] !== "analytics" || queryKey[1] !== businessId) {
        return;
      }

      const activeQueries = queryClient.getQueryCache().findAll({
        queryKey: ANALYTICS_QUERY_KEYS.business(businessId),
        type: "active",
      });

      const nextSummary = {
        pausedCount: activeQueries.filter(
          (query) => query.state.fetchStatus === "paused",
        ).length,
        failedCount: activeQueries.filter(
          (query) => query.state.status === "error",
        ).length,
        cachedReportCount: activeQueries.filter(
          (query) => query.state.data !== undefined,
        ).length,
        totalActiveReports: activeQueries.length,
      };

      setCacheSummary((current) =>
        current.pausedCount === nextSummary.pausedCount &&
        current.failedCount === nextSummary.failedCount &&
        current.cachedReportCount === nextSummary.cachedReportCount &&
        current.totalActiveReports === nextSummary.totalActiveReports
          ? current
          : nextSummary,
      );
    });
  }, [queryClient, businessId]);

  useEffect(() => {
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

  const remainingCooldownMs = Math.max(0, rateLimitUntil - now);

  return {
    isOnline,
    isOffline,

    fetchingCount,

    isFetching: fetchingCount > 0,

    pausedCount: cacheSummary.pausedCount,

    failedCount: cacheSummary.failedCount,

    cachedReportCount: cacheSummary.cachedReportCount,

    totalActiveReports: cacheSummary.totalActiveReports,

    isRateLimited: remainingCooldownMs > 0,

    remainingCooldownMs,

    remainingCooldownSeconds: Math.ceil(remainingCooldownMs / 1_000),
  };
};
