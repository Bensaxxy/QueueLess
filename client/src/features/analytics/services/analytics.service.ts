import api from "../../../services/api";

import type { ApiResponse } from "../../../types/api.types";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_ENDPOINTS,
} from "../constants/analytics.constants";

import type {
  AnalyticsQuery,
  AnalyticsTrendsQuery,
  AnalyticsComparisonQuery,
  AnalyticsOverviewResponse,
  AnalyticsTrendsResponse,
  AnalyticsStatusDistributionResponse,
  AnalyticsPerformanceResponse,
  AnalyticsPeakHoursResponse,
  AnalyticsDashboardResponse,
} from "../types/analytics.types";

// --------------------------------------------------
// Analytics request parameters
// --------------------------------------------------

type AnalyticsRequestParams = Record<string, string | number>;

// --------------------------------------------------
// Build shared analytics request parameters
// --------------------------------------------------

export const buildAnalyticsRequestParams = (
  query: AnalyticsQuery,
): AnalyticsRequestParams => {
  const params: AnalyticsRequestParams = {
    range: query.range,

    timezone: query.timezone,
  };

  // Custom dates are only supported when the
  // selected reporting range is custom.

  if (query.range === "custom") {
    if (query.startDate) {
      params.startDate = query.startDate;
    }

    if (query.endDate) {
      params.endDate = query.endDate;
    }
  }

  // Omit unselected resource filters.

  if (query.queueId) {
    params.queueId = query.queueId;
  }

  if (query.serviceId) {
    params.serviceId = query.serviceId;
  }

  return params;
};

// --------------------------------------------------
// Build analytics trends parameters
// --------------------------------------------------

export const buildAnalyticsTrendsParams = (
  query: AnalyticsTrendsQuery,
): AnalyticsRequestParams => ({
  ...buildAnalyticsRequestParams(query),

  interval: query.interval,
});

// --------------------------------------------------
// Build performance comparison parameters
// --------------------------------------------------

export const buildAnalyticsComparisonParams = (
  query: AnalyticsComparisonQuery,
): AnalyticsRequestParams => ({
  ...buildAnalyticsRequestParams(query),

  sortBy: query.sortBy,

  sortOrder: query.sortOrder,

  limit: query.limit,
});

// --------------------------------------------------
// Shared analytics request
// --------------------------------------------------

const getAnalyticsData = async <TResponse>(
  endpoint: string,

  params: AnalyticsRequestParams,

  signal?: AbortSignal,
): Promise<TResponse> => {
  const response = await api.get<ApiResponse<TResponse>>(endpoint, {
    params,

    signal,

    timeout: ANALYTICS_CONFIG.REQUEST_TIMEOUT_MS,
  });

  return response.data.data;
};

// --------------------------------------------------
// Get analytics overview
// --------------------------------------------------

export const getAnalyticsOverview = (
  query: AnalyticsQuery,

  signal?: AbortSignal,
): Promise<AnalyticsOverviewResponse> =>
  getAnalyticsData<AnalyticsOverviewResponse>(
    ANALYTICS_ENDPOINTS.OVERVIEW,

    buildAnalyticsRequestParams(query),

    signal,
  );

// --------------------------------------------------
// Get analytics trends
// --------------------------------------------------

export const getAnalyticsTrends = (
  query: AnalyticsTrendsQuery,

  signal?: AbortSignal,
): Promise<AnalyticsTrendsResponse> =>
  getAnalyticsData<AnalyticsTrendsResponse>(
    ANALYTICS_ENDPOINTS.TRENDS,

    buildAnalyticsTrendsParams(query),

    signal,
  );

// --------------------------------------------------
// Get ticket status distribution
// --------------------------------------------------

export const getAnalyticsStatusDistribution = (
  query: AnalyticsQuery,

  signal?: AbortSignal,
): Promise<AnalyticsStatusDistributionResponse> =>
  getAnalyticsData<AnalyticsStatusDistributionResponse>(
    ANALYTICS_ENDPOINTS.STATUS_DISTRIBUTION,

    buildAnalyticsRequestParams(query),

    signal,
  );

// --------------------------------------------------
// Get queue performance comparison
// --------------------------------------------------

export const getAnalyticsQueuePerformance = (
  query: AnalyticsComparisonQuery,

  signal?: AbortSignal,
): Promise<AnalyticsPerformanceResponse> =>
  getAnalyticsData<AnalyticsPerformanceResponse>(
    ANALYTICS_ENDPOINTS.QUEUES,

    buildAnalyticsComparisonParams(query),

    signal,
  );

// --------------------------------------------------
// Get service performance comparison
// --------------------------------------------------

export const getAnalyticsServicePerformance = (
  query: AnalyticsComparisonQuery,

  signal?: AbortSignal,
): Promise<AnalyticsPerformanceResponse> =>
  getAnalyticsData<AnalyticsPerformanceResponse>(
    ANALYTICS_ENDPOINTS.SERVICES,

    buildAnalyticsComparisonParams(query),

    signal,
  );

// --------------------------------------------------
// Get peak customer arrival hours
// --------------------------------------------------

export const getAnalyticsPeakHours = (
  query: AnalyticsQuery,

  signal?: AbortSignal,
): Promise<AnalyticsPeakHoursResponse> =>
  getAnalyticsData<AnalyticsPeakHoursResponse>(
    ANALYTICS_ENDPOINTS.PEAK_HOURS,

    buildAnalyticsRequestParams(query),

    signal,
  );

// --------------------------------------------------
// Get business dashboard analytics
// --------------------------------------------------

export const getAnalyticsDashboard = (
  query: AnalyticsQuery,

  signal?: AbortSignal,
): Promise<AnalyticsDashboardResponse> =>
  getAnalyticsData<AnalyticsDashboardResponse>(
    ANALYTICS_ENDPOINTS.DASHBOARD,

    buildAnalyticsRequestParams(query),

    signal,
  );
