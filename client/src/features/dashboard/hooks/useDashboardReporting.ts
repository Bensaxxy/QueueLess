import { useMemo } from "react";

import { useAnalyticsDashboard } from "../../analytics/hooks/useAnalyticsDashboard";

import { useAnalyticsRefresh } from "../../analytics/hooks/useAnalyticsRefresh";

import { useAnalyticsRequestStatus } from "../../analytics/hooks/useAnalyticsRequestStatus";

import { useAnalyticsRateLimitRecovery } from "../../analytics/hooks/useAnalyticsRateLimitRecovery";

import { resolveAnalyticsTimezone } from "../../analytics/utils/analytics-date.utils";

import { getAnalyticsErrorDetails } from "../../analytics/utils/analytics-error.utils";

import { shouldSuppressCachedData } from "../../../lib/errors/api-error.utils";

import type { AnalyticsQuery } from "../../analytics/types/analytics.types";

import { DASHBOARD_REPORTING_QUERY } from "../constants/dashboard.constants";

interface UseDashboardReportingOptions {
  businessId: string;
  businessTimezone?: string | null;
}

export const useDashboardReporting = ({
  businessId,
  businessTimezone,
}: UseDashboardReportingOptions) => {
  const timezone = resolveAnalyticsTimezone(businessTimezone);

  const query = useMemo<AnalyticsQuery>(
    () => ({
      ...DASHBOARD_REPORTING_QUERY,
      timezone,
    }),
    [timezone],
  );

  const report = useAnalyticsDashboard(businessId, query);

  const refresh = useAnalyticsRefresh(businessId);

  const requestStatus = useAnalyticsRequestStatus(businessId);

  useAnalyticsRateLimitRecovery(businessId ?? "");

  const errorDetails = report.error
    ? getAnalyticsErrorDetails(report.error)
    : null;

  const isAccessDenied = shouldSuppressCachedData(report.error);

  // Never display cached business reports after
  // an explicit access-denied response.
  const data = isAccessDenied ? undefined : report.data;

  const isStale =
    Boolean(data) &&
    (report.isError ||
      report.isPaused ||
      requestStatus.isOffline ||
      requestStatus.isRateLimited);

  const isInitialLoading =
    !data &&
    report.isPending &&
    !report.isPaused &&
    !requestStatus.isOffline &&
    !requestStatus.isRateLimited;

  const isWaiting =
    !data &&
    !isAccessDenied &&
    (report.isPaused || requestStatus.isOffline || requestStatus.isRateLimited);

  const isInitialError = !data && report.isError && !isWaiting;

  const retryReport = () => {
    if (
      report.isFetching ||
      requestStatus.isOffline ||
      requestStatus.isRateLimited ||
      isAccessDenied
    ) {
      return;
    }

    void report.refetch({
      cancelRefetch: false,
    });
  };

  return {
    query,
    timezone,

    data,

    error: report.error,
    errorDetails,

    isAccessDenied,
    isInitialLoading,
    isInitialError,
    isWaiting,
    isStale,

    isFetching: report.isFetching,

    requestStatus,
    refresh,

    retryReport,
  };
};
