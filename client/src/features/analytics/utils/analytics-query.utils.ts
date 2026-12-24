import { queryOptions, type QueryKey } from "@tanstack/react-query";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import {
  getAnalyticsErrorDetails,
  shouldRetryAnalyticsQuery,
  getAnalyticsRetryDelay,
} from "./analytics-error.utils";

import {
  registerAnalyticsRateLimit,
  getAnalyticsRateLimitRemaining,
  isAnalyticsRateLimited,
} from "./analytics-rate-limit.utils";

export type AnalyticsRefreshMode =
  | "overview"
  | "dashboard"
  | "historical"
  | "manual";

export interface AnalyticsHookOptions {
  enabled?: boolean;
  autoRefresh?: boolean;
}

interface CreateAnalyticsQueryOptions<TData, TQueryKey extends QueryKey> {
  queryKey: TQueryKey;

  queryFn: (signal: AbortSignal) => Promise<TData>;

  enabled: boolean;

  refreshMode: AnalyticsRefreshMode;

  autoRefresh?: boolean;
}

export class AnalyticsRateLimitCooldownError extends Error {
  constructor() {
    super("Analytics requests are temporarily paused.");

    this.name = "AnalyticsRateLimitCooldownError";
  }
}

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

    default:
      return false;
  }
};

export const getAnalyticsCooldownRemaining = (
  error: unknown,
  errorUpdatedAt: number,
): number => {
  if (!error || !errorUpdatedAt) {
    return 0;
  }

  const details = getAnalyticsErrorDetails(error);

  if (details.category !== "rate-limit") {
    return 0;
  }

  const retryAfterMs =
    details.retryAfterMs ?? ANALYTICS_CONFIG.RATE_LIMIT_RETRY_DELAY_MS;

  return Math.max(0, errorUpdatedAt + retryAfterMs - Date.now());
};

export const canAutomaticallyRefetch = (
  error: unknown,
  errorUpdatedAt: number,
): boolean => {
  if (!error) {
    return true;
  }

  if (error instanceof AnalyticsRateLimitCooldownError) {
    return true;
  }

  const details = getAnalyticsErrorDetails(error);

  switch (details.category) {
    case "authentication":
    case "authorization":
    case "validation":
    case "not-found":
    case "cancelled":
    case "unknown":
      return false;

    case "rate-limit":
      return getAnalyticsCooldownRemaining(error, errorUpdatedAt) === 0;

    default:
      return true;
  }
};

export const createAnalyticsQueryOptions = <TData, TQueryKey extends QueryKey>({
  queryKey,
  queryFn,
  enabled,
  refreshMode,
  autoRefresh = true,
}: CreateAnalyticsQueryOptions<TData, TQueryKey>) => {
  const businessId = typeof queryKey[1] === "string" ? queryKey[1] : "";

  return queryOptions({
    queryKey,

    enabled,

    queryFn: async ({ signal }) => {
      if (businessId && isAnalyticsRateLimited(businessId)) {
        throw new AnalyticsRateLimitCooldownError();
      }

      const session = captureSession();

      try {
        return await queryFn(signal);
      } catch (error) {
        const details = getAnalyticsErrorDetails(error);

        if (
          businessId &&
          session &&
          isCurrentSession(session.identity) &&
          details.category === "rate-limit"
        ) {
          registerAnalyticsRateLimit(
            businessId,
            details.retryAfterMs ?? ANALYTICS_CONFIG.RATE_LIMIT_RETRY_DELAY_MS,
          );
        }

        throw error;
      }
    },

    staleTime: ANALYTICS_CONFIG.STALE_TIME_MS,

    gcTime: ANALYTICS_CONFIG.GC_TIME_MS,

    refetchOnMount: true,

    networkMode: "online",

    retry: (failureCount, error) => {
      if (
        error instanceof AnalyticsRateLimitCooldownError ||
        isAnalyticsRateLimited(businessId)
      ) {
        return false;
      }

      return shouldRetryAnalyticsQuery(failureCount, error);
    },

    retryDelay: getAnalyticsRetryDelay,

    retryOnMount: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: (query) => {
      if (isAnalyticsRateLimited(businessId)) {
        return false;
      }

      return canAutomaticallyRefetch(
        query.state.error,
        query.state.errorUpdatedAt,
      );
    },

    refetchIntervalInBackground: false,

    refetchInterval: (query) => {
      if (!enabled || !autoRefresh || refreshMode === "manual") {
        return false;
      }

      const sharedCooldown = getAnalyticsRateLimitRemaining(businessId);

      const queryCooldown = getAnalyticsCooldownRemaining(
        query.state.error,
        query.state.errorUpdatedAt,
      );

      const cooldown = Math.max(sharedCooldown, queryCooldown);

      if (cooldown > 0) {
        return Math.max(1_000, cooldown + 250);
      }

      if (
        !canAutomaticallyRefetch(query.state.error, query.state.errorUpdatedAt)
      ) {
        return false;
      }

      return getAnalyticsRefreshInterval(refreshMode);
    },
  });
};
