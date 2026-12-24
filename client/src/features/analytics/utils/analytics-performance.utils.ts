import type {
  AnalyticsPerformanceItem,
  AnalyticsSortField,
  AnalyticsSortOrder,
} from "../types/analytics.types";

import type {
  AnalyticsPerformanceChartPoint,
  AnalyticsPerformanceResourceType,
} from "../types/analytics-performance.types";

import {
  ANALYTICS_PERFORMANCE_COLORS,
  getPerformanceMetricDefinition,
} from "../constants/analytics-performance.constants";

export const getPerformanceMetricValue = (
  item: AnalyticsPerformanceItem,
  metric: AnalyticsSortField,
): number | null => {
  const metrics = item.metrics;

  switch (metric) {
    case "totalTickets":
      return metrics.totalTickets;

    case "completedTickets":
      return metrics.completedTickets;

    case "cancelledTickets":
      return metrics.cancelledTickets;

    case "averageWaitingTime":
      return metrics.averageWaitingTime.averageSeconds;

    case "averageServiceTime":
      return metrics.averageServiceTime.averageSeconds;

    case "averageTurnaroundTime":
      return metrics.averageTurnaroundTime.averageSeconds;

    case "completionRate":
      return metrics.completionRate;

    default:
      return null;
  }
};

export const getPerformanceMetricSampleCount = (
  item: AnalyticsPerformanceItem,
  metric: AnalyticsSortField,
): number | null => {
  switch (metric) {
    case "averageWaitingTime":
      return item.metrics.averageWaitingTime.sampleCount;

    case "averageServiceTime":
      return item.metrics.averageServiceTime.sampleCount;

    case "averageTurnaroundTime":
      return item.metrics.averageTurnaroundTime.sampleCount;

    case "completionRate":
    default:
      return null;
  }
};

export const formatPerformanceDuration = (seconds: number): string => {
  const totalSeconds = Math.round(seconds);

  const hours = Math.floor(totalSeconds / 3600);

  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
};

export const formatPerformanceMetric = (
  value: number | null,
  metric: AnalyticsSortField,
): string => {
  if (value === null || !Number.isFinite(value) || value < 0) {
    return "—";
  }

  const definition = getPerformanceMetricDefinition(metric);

  switch (definition.format) {
    case "duration":
      return formatPerformanceDuration(value);

    case "percentage":
      return `${new Intl.NumberFormat("en", {
        maximumFractionDigits: 1,
      }).format(value)}%`;

    default:
      return new Intl.NumberFormat("en").format(value);
  }
};

export const createPerformanceChartData = (
  items: readonly AnalyticsPerformanceItem[],
  metric: AnalyticsSortField,
): AnalyticsPerformanceChartPoint[] => {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    isActive: item.isActive,
    value: getPerformanceMetricValue(item, metric),
    item,
  }));
};

export const getPerformanceChartMaximum = (
  points: readonly AnalyticsPerformanceChartPoint[],
  metric: AnalyticsSortField,
): number => {
  const definition = getPerformanceMetricDefinition(metric);

  if (definition.format === "percentage") {
    return 100;
  }

  return Math.max(
    0,
    ...points.map((point) => {
      const value = point.value;

      return value !== null && Number.isFinite(value) && value >= 0 ? value : 0;
    }),
  );
};

export const getPerformanceBarWidth = (
  value: number | null,
  maximum: number,
): number => {
  if (value === null || !Number.isFinite(value) || value <= 0 || maximum <= 0) {
    return 0;
  }

  return Math.min(100, (value / maximum) * 100);
};

export const getPerformanceBarColor = (
  resourceType: AnalyticsPerformanceResourceType,
  isActive: boolean,
): string => {
  if (!isActive) {
    return ANALYTICS_PERFORMANCE_COLORS.INACTIVE;
  }

  return resourceType === "queue"
    ? ANALYTICS_PERFORMANCE_COLORS.QUEUE
    : ANALYTICS_PERFORMANCE_COLORS.SERVICE;
};

export const getPerformanceResourceLabel = (
  resourceType: AnalyticsPerformanceResourceType,
  plural = false,
): string => {
  if (resourceType === "queue") {
    return plural ? "queues" : "queue";
  }

  return plural ? "services" : "service";
};

export const getPerformanceInactiveLabel = (
  resourceType: AnalyticsPerformanceResourceType,
): string => {
  return resourceType === "queue" ? "Archived" : "Inactive";
};

export const getPerformanceDefaultSortOrder = (
  metric: AnalyticsSortField,
): AnalyticsSortOrder => {
  const definition = getPerformanceMetricDefinition(metric);

  return definition.preference === "lower" ? "asc" : "desc";
};
