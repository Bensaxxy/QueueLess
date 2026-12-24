import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../../features/analytics/constants/analytics.constants";

import { CUSTOMER_QUERY_KEYS } from "../../features/customers/constants/customers.constants";

import {
  captureSession,
  isCurrentSession,
} from "../session/session-manager";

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

  const sessionIdentity =
    payload.sessionIdentity ?? captureSession()?.identity;

  if (
    !businessId.trim() ||
    !sessionIdentity ||
    !isCurrentSession(sessionIdentity)
  ) {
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

  const shouldInvalidateCustomers =
    event.startsWith("queue.") || event.startsWith("service.");

  let customerQueryCount = 0;

  if (shouldInvalidateCustomers) {
    const customerQueryKey = CUSTOMER_QUERY_KEYS.business(businessId);

    customerQueryCount = queryClient.getQueryCache().findAll({
      queryKey: customerQueryKey,
    }).length;

    await queryClient.cancelQueries({
      queryKey: customerQueryKey,
    });

    if (!isCurrentSession(sessionIdentity)) {
      return {
        synchronized: false,
        invalidatedQueries: 0,
        refreshDeferred: false,
      };
    }

    await queryClient.invalidateQueries({
      queryKey: customerQueryKey,
      refetchType: "none",
    });

    if (!isCurrentSession(sessionIdentity)) {
      return {
        synchronized: false,
        invalidatedQueries: 0,
        refreshDeferred: false,
      };
    }
  }

  const queryFilters = {
    queryKey: ANALYTICS_QUERY_KEYS.business(businessId),

    predicate: (query: { queryKey: QueryKey }) =>
      matchesAnalyticsReport(query.queryKey, businessId, reports),
  };

  const affectedQueries = queryClient.getQueryCache().findAll(queryFilters);

  if (!isCurrentSession(sessionIdentity)) {
    return {
      synchronized: false,
      invalidatedQueries: 0,
      refreshDeferred: false,
    };
  }

  if (affectedQueries.length === 0) {
    return {
      synchronized: true,
      invalidatedQueries: customerQueryCount,
      refreshDeferred: false,
    };
  }

  // Cancel affected pre-mutation requests first.
  // Existing cached data is preserved.

  await queryClient.cancelQueries(queryFilters, {
    revert: true,
  });

  if (!isCurrentSession(sessionIdentity)) {
    return {
      synchronized: false,
      invalidatedQueries: 0,
      refreshDeferred: false,
    };
  }

  // Mark every affected report stale,
  // including inactive cached reports.

  await queryClient.invalidateQueries({
    ...queryFilters,

    refetchType: "none",
  });

  if (!isCurrentSession(sessionIdentity)) {
    return {
      synchronized: false,
      invalidatedQueries: 0,
      refreshDeferred: false,
    };
  }

  const canRefetch =
    refetchActive && isBrowserOnline() && !isAnalyticsRateLimited(businessId);

  if (!canRefetch) {
    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length + customerQueryCount,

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

      invalidatedQueries: affectedQueries.length + customerQueryCount,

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

      invalidatedQueries: affectedQueries.length + customerQueryCount,

      refreshDeferred: false,
    };
  } catch {
    return {
      synchronized: true,

      invalidatedQueries: affectedQueries.length + customerQueryCount,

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
