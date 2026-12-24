import { queryOptions, type QueryKey } from "@tanstack/react-query";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";

import {
  getAnalyticsErrorDetails,
  getAnalyticsRetryDelay,
  shouldRetryAnalyticsQuery,
} from "./analytics-error.utils";

// --------------------------------------------------
// Analytics refresh modes
// --------------------------------------------------

export type AnalyticsRefreshMode =
  | "overview"
  | "dashboard"
  | "historical"
  | "manual";

// --------------------------------------------------
// Analytics hook options
// --------------------------------------------------

export interface AnalyticsHookOptions {
  enabled?: boolean;

  autoRefresh?: boolean;
}

// --------------------------------------------------
// Analytics query configuration
// --------------------------------------------------

interface CreateAnalyticsQueryOptions<TData, TQueryKey extends QueryKey> {
  queryKey: TQueryKey;

  queryFn: (signal: AbortSignal) => Promise<TData>;

  enabled: boolean;

  refreshMode: AnalyticsRefreshMode;

  autoRefresh?: boolean;
}

// --------------------------------------------------
// Resolve refresh interval
// --------------------------------------------------

export const getAnalyticsRefreshInterval = (
  mode: AnalyticsRefreshMode,
): number | false => {
  switch (mode) {
    case "overview":
      return ANALYTICS_CONFIG.OVERVIEW_REFETCH_INTERVAL_MS;

    case "dashboard":
      return ANALYTICS_CONFIG.DASHBOARD_REFETCH_INTERVAL_MS;

    case "historical":
      return ANALYTICS_CONFIG.HISTORICAL_REFETCH_INTERVAL_MS;

    case "manual":
      return false;
  }
};

// --------------------------------------------------
// Check rate-limit cooldown
// --------------------------------------------------

export const getAnalyticsCooldownRemaining = (
  error: unknown,

  errorUpdatedAt: number,
): number => {
  if (!error || errorUpdatedAt <= 0) {
    return 0;
  }

  const details = getAnalyticsErrorDetails(error);

  if (details.category !== "rate-limit") {
    return 0;
  }

  const retryAfter =
    details.retryAfterMs ?? ANALYTICS_CONFIG.RATE_LIMIT_RETRY_DELAY_MS;

  return Math.max(
    errorUpdatedAt + retryAfter - Date.now(),

    0,
  );
};

// --------------------------------------------------
// Check whether background refetching is allowed
// --------------------------------------------------

const canAutomaticallyRefetch = (
  error: unknown,

  errorUpdatedAt: number,
): boolean => {
  if (!error) {
    return true;
  }

  const details = getAnalyticsErrorDetails(error);

  if (details.category === "rate-limit") {
    return (
      getAnalyticsCooldownRemaining(
        error,

        errorUpdatedAt,
      ) === 0
    );
  }

  return ![
    "authentication",
    "authorization",
    "validation",
    "not-found",
    "cancelled",
    "unknown",
  ].includes(details.category);
};

// --------------------------------------------------
// Create shared analytics query options
// --------------------------------------------------

export const createAnalyticsQueryOptions = <TData, TQueryKey extends QueryKey>(
  options: CreateAnalyticsQueryOptions<TData, TQueryKey>,
) => {
  return queryOptions({
    queryKey: options.queryKey,

    queryFn: ({ signal }) => options.queryFn(signal),

    enabled: options.enabled,

    staleTime: ANALYTICS_CONFIG.STALE_TIME_MS,

    gcTime: ANALYTICS_CONFIG.GC_TIME_MS,

    networkMode: "online",

    retry: shouldRetryAnalyticsQuery,

    retryDelay: getAnalyticsRetryDelay,

    // Do not poll inactive browser tabs.

    refetchIntervalInBackground: false,

    // Avoid retrying failed queries immediately
    // when their components remount.

    retryOnMount: false,

    // Avoid automatically refreshing expensive
    // analytics whenever the window gains focus.

    refetchOnWindowFocus: false,

    // Resume appropriate queries after reconnecting.

    refetchOnReconnect: (query) =>
      canAutomaticallyRefetch(
        query.state.error,

        query.state.errorUpdatedAt,
      ),

    // Apply controlled background refresh.

    refetchInterval: (query) => {
      if (!options.enabled || options.autoRefresh === false) {
        return false;
      }

      if (query.state.error) {
        const details = getAnalyticsErrorDetails(query.state.error);

        if (details.category === "rate-limit") {
          const remaining = getAnalyticsCooldownRemaining(
            query.state.error,

            query.state.errorUpdatedAt,
          );

          if (remaining > 0) {
            return Math.max(
              remaining,

              1000,
            );
          }
        }

        if (
          !canAutomaticallyRefetch(
            query.state.error,

            query.state.errorUpdatedAt,
          )
        ) {
          return false;
        }
      }

      return getAnalyticsRefreshInterval(options.refreshMode);
    },
  });
};
