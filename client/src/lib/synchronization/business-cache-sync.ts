import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../../features/analytics/constants/analytics.constants";

import { isAnalyticsRateLimited } from "../../features/analytics/utils/analytics-rate-limit.utils";

import {
  BUSINESS_SYNC_ANALYTICS_REPORTS,
  BUSINESS_SYNC_CONFIG,
} from "./business-sync.constants";

import type { AnalyticsReportName } from "./business-sync.constants";

import type {
  BusinessSyncPayload,
  BusinessSyncOptions,
  BusinessSyncResult,
} from "./business-sync.types";

const isBrowserOnline = (): boolean => {
  if (typeof navigator === "undefined") {
    return true;
  }

  return navigator.onLine;
};

const matchesAnalyticsReport = (
  queryKey: QueryKey,
  businessId: string,
  reports: readonly AnalyticsReportName[],
): boolean => {
  if (queryKey[0] !== "analytics" || queryKey[1] !== businessId) {
    return false;
  }

  const reportName = queryKey[2];

  if (typeof reportName !== "string") {
    return false;
  }

  return reports.some((report) => report === reportName);
};

export const synchronizeBusinessCache = async (
  queryClient: QueryClient,
  payload: BusinessSyncPayload,
  options: BusinessSyncOptions = {},
): Promise<BusinessSyncResult> => {
  const { businessId, event } = payload;

  if (!businessId.trim()) {
    return {
      synchronized: false,
      invalidatedQueries: 0,
      refreshDeferred: false,
    };
  }

  const reports: readonly AnalyticsReportName[] =
    BUSINESS_SYNC_ANALYTICS_REPORTS[event];

  const refetchActive =
    options.refetchActive ?? BUSINESS_SYNC_CONFIG.REFETCH_ACTIVE_BY_DEFAULT;

  const queryFilters = {
    queryKey: ANALYTICS_QUERY_KEYS.business(businessId),

    predicate: (query: { queryKey: QueryKey }) =>
      matchesAnalyticsReport(query.queryKey, businessId, reports),
  };

  const affectedQueries = queryClient.getQueryCache().findAll(queryFilters);

  if (affectedQueries.length === 0) {
    return {
      synchronized: true,
      invalidatedQueries: 0,
      refreshDeferred: false,
    };
  }

  // Cancel affected pre-mutation requests first.
  // Existing cached data is preserved.

  await queryClient.cancelQueries(queryFilters, {
    revert: true,
  });

  // Mark every affected report stale,
  // including inactive cached reports.

  await queryClient.invalidateQueries({
    ...queryFilters,

    refetchType: "none",
  });

  const canRefetch =
    refetchActive && isBrowserOnline() && !isAnalyticsRateLimited(businessId);

  if (!canRefetch) {
    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length,

      refreshDeferred: true,
    };
  }

  const activeQueries = queryClient
    .getQueryCache()
    .findAll({
      ...queryFilters,

      type: "active",
    })
    .filter((query) => !query.isDisabled());

  if (activeQueries.length === 0) {
    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length,

      refreshDeferred: false,
    };
  }

  try {
    await queryClient.refetchQueries(
      {
        ...queryFilters,

        type: "active",
      },
      {
        cancelRefetch: true,

        throwOnError: true,
      },
    );

    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length,

      refreshDeferred: false,
    };
  } catch {
    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length,

      refreshDeferred: true,
    };
  }
};

export const scheduleBusinessCacheSync = (
  queryClient: QueryClient,
  payload: BusinessSyncPayload,
  options?: BusinessSyncOptions,
): void => {
  void synchronizeBusinessCache(queryClient, payload, options).catch(
    (error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn("[Business cache synchronization]", {
          event: payload.event,
          error,
        });
      }
    },
  );
};
