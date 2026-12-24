import type {
  AnalyticsStatusDistributionItem,
  AnalyticsPeakHoursResponse,
} from "../types/analytics.types";

import type {
  AnalyticsStatusChartPoint,
  AnalyticsPeakHourChartPoint,
  AnalyticsStatusDefinition,
} from "../types/analytics-distribution.types";

import {
  ANALYTICS_DISTRIBUTION_CONFIG,
  ANALYTICS_DISTRIBUTION_STATUS_DEFINITIONS,
  ANALYTICS_DISTRIBUTION_STATUS_ORDER,
  ANALYTICS_PEAK_HOURS_CHART_COLORS,
} from "../constants/analytics-distribution.constants";

export const normalizeAnalyticsStatusKey = (status: string): string => {
  return status
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
};

export const getAnalyticsStatusDefinition = (
  status: string,
): AnalyticsStatusDefinition => {
  const normalizedStatus = normalizeAnalyticsStatusKey(status);

  return (
    ANALYTICS_DISTRIBUTION_STATUS_DEFINITIONS[normalizedStatus] ?? {
      label: status,
      color: ANALYTICS_DISTRIBUTION_CONFIG.UNKNOWN_STATUS_COLOR,
      description: "Ticket status.",
    }
  );
};

export const getAnalyticsStatusSortOrder = (status: string): number => {
  const normalizedStatus = normalizeAnalyticsStatusKey(status);

  const index = ANALYTICS_DISTRIBUTION_STATUS_ORDER.findIndex(
    (item) => item === normalizedStatus,
  );

  return index === -1 ? ANALYTICS_DISTRIBUTION_STATUS_ORDER.length : index;
};

export const createStatusDistributionChartData = (
  distribution: readonly AnalyticsStatusDistributionItem[],
): AnalyticsStatusChartPoint[] => {
  return distribution
    .map((item) => {
      const definition = getAnalyticsStatusDefinition(item.status);

      return {
        status: item.status,
        label: definition.label,
        count: item.count,
        percentage: item.percentage,
        color: definition.color,
      };
    })
    .sort(
      (first, second) =>
        getAnalyticsStatusSortOrder(first.status) -
        getAnalyticsStatusSortOrder(second.status),
    );
};

export const formatAnalyticsHour = (hour: number): string => {
  return `${String(hour).padStart(2, "0")}:00`;
};

export const formatAnalyticsHourRange = (hour: number): string => {
  const nextHour = (hour + 1) % ANALYTICS_DISTRIBUTION_CONFIG.HOURS_PER_DAY;

  return `${formatAnalyticsHour(hour)}–${formatAnalyticsHour(nextHour)}`;
};

export const createPeakHoursChartData = (
  response: AnalyticsPeakHoursResponse,
): AnalyticsPeakHourChartPoint[] => {
  return [...response.hours]
    .sort((first, second) => first.hour - second.hour)
    .map((item) => {
      const isPeak = response.peakHour?.hour === item.hour;

      return {
        hour: item.hour,

        label: formatAnalyticsHour(item.hour),

        timeRange: formatAnalyticsHourRange(item.hour),

        totalTickets: item.totalTickets,

        percentage: item.percentage,

        isPeak,

        color: isPeak
          ? ANALYTICS_PEAK_HOURS_CHART_COLORS.PEAK
          : ANALYTICS_PEAK_HOURS_CHART_COLORS.DEFAULT,
      };
    });
};

export const formatDistributionPercentage = (value: number | null): string => {
  if (value === null || !Number.isFinite(value)) {
    return "—";
  }

  return `${new Intl.NumberFormat("en", {
    maximumFractionDigits: 1,
  }).format(value)}%`;
};

export const formatDistributionCount = (value: number): string => {
  return new Intl.NumberFormat("en").format(value);
};

export const formatDistributionCompactCount = (value: number): string => {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
};

export const hasStatusDistributionData = (
  points: readonly AnalyticsStatusChartPoint[],
): boolean => {
  return points.some((point) => point.count > 0);
};

export const hasPeakHoursData = (
  points: readonly AnalyticsPeakHourChartPoint[],
): boolean => {
  return points.some((point) => point.totalTickets > 0);
};
