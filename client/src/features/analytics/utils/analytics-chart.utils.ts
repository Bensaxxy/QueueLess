import type {
  AnalyticsTrendPoint,
  ResolvedAnalyticsInterval,
} from "../types/analytics.types";

import type {
  AnalyticsActivityChartPoint,
  AnalyticsDurationChartPoint,
  AnalyticsDurationSeriesKey,
  AnalyticsChartValueType,
} from "../types/analytics-chart.types";

export const createActivityChartData = (
  points: readonly AnalyticsTrendPoint[],
): AnalyticsActivityChartPoint[] => {
  return points.map((point) => ({
    key: point.key,
    label: point.label,

    startDate: point.startDate,
    endDateExclusive: point.endDateExclusive,

    totalTickets: point.totalTickets,
    startedTickets: point.startedTickets,
    completedTickets: point.completedTickets,
    cancelledTickets: point.cancelledTickets,
  }));
};

export const createDurationChartData = (
  points: readonly AnalyticsTrendPoint[],
): AnalyticsDurationChartPoint[] => {
  return points.map((point) => ({
    key: point.key,
    label: point.label,

    startDate: point.startDate,
    endDateExclusive: point.endDateExclusive,

    averageWaitingTime:
      point.averageWaitingTime.averageSeconds,

    averageServiceTime:
      point.averageServiceTime.averageSeconds,

    averageTurnaroundTime:
      point.averageTurnaroundTime.averageSeconds,

    waitingSampleCount:
      point.averageWaitingTime.sampleCount,

    serviceSampleCount:
      point.averageServiceTime.sampleCount,

    turnaroundSampleCount:
      point.averageTurnaroundTime.sampleCount,
  }));
};

export const hasAnalyticsActivityData = (
  points: readonly AnalyticsActivityChartPoint[],
): boolean => {
  return points.some(
    (point) =>
      point.totalTickets > 0 ||
      point.startedTickets > 0 ||
      point.completedTickets > 0 ||
      point.cancelledTickets > 0,
  );
};

export const hasAnalyticsDurationData = (
  points: readonly AnalyticsDurationChartPoint[],
): boolean => {
  return points.some(
    (point) =>
      point.averageWaitingTime !== null ||
      point.averageServiceTime !== null ||
      point.averageTurnaroundTime !== null,
  );
};

export const getAnalyticsDurationSampleCount = (
  point: AnalyticsDurationChartPoint,
  key: AnalyticsDurationSeriesKey,
): number => {
  switch (key) {
    case "averageWaitingTime":
      return point.waitingSampleCount;

    case "averageServiceTime":
      return point.serviceSampleCount;

    case "averageTurnaroundTime":
      return point.turnaroundSampleCount;
  }
};

export const formatAnalyticsChartDuration = (
  seconds: number | null,
): string => {
  if (
    seconds === null ||
    !Number.isFinite(seconds) ||
    seconds < 0
  ) {
    return "—";
  }

  const rounded = Math.round(seconds);

  if (rounded < 60) {
    return `${rounded}s`;
  }

  const minutes = Math.floor(rounded / 60);
  const remainingSeconds = rounded % 60;

  if (minutes < 60) {
    return remainingSeconds > 0
      ? `${minutes}m ${remainingSeconds}s`
      : `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${hours}h`;
};

export const formatAnalyticsChartValue = (
  value: number | null,
  valueType: AnalyticsChartValueType,
): string => {
  if (
    value === null ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  switch (valueType) {
    case "duration":
      return formatAnalyticsChartDuration(value);

    case "percentage":
      return `${new Intl.NumberFormat("en", {
        maximumFractionDigits: 2,
      }).format(value)}%`;

    default:
      return new Intl.NumberFormat("en", {
        maximumFractionDigits: 2,
      }).format(value);
  }
};

export const formatAnalyticsChartAxisNumber = (
  value: number,
): string => {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
};

export const formatAnalyticsChartAxisDuration = (
  seconds: number,
): string => {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }

  if (seconds < 3600) {
    return `${Number(
      (seconds / 60).toFixed(1),
    )}m`;
  }

  return `${Number(
    (seconds / 3600).toFixed(1),
  )}h`;
};

export const getAnalyticsChartTickInterval = (
  pointCount: number,
  maximumTicks = 8,
): number => {
  if (pointCount <= maximumTicks) {
    return 0;
  }

  return Math.max(
    0,
    Math.ceil(pointCount / maximumTicks) - 1,
  );
};

export const getAnalyticsResolvedIntervalLabel = (
  interval: ResolvedAnalyticsInterval,
): string => {
  switch (interval) {
    case "hour":
      return "Hourly";

    case "day":
      return "Daily";

    case "week":
      return "Weekly";

    case "month":
      return "Monthly";
  }
};

export const calculateActivityChartTotals = (
  points: readonly AnalyticsActivityChartPoint[],
) => {
  return points.reduce(
    (totals, point) => ({
      totalTickets:
        totals.totalTickets + point.totalTickets,

      startedTickets:
        totals.startedTickets + point.startedTickets,

      completedTickets:
        totals.completedTickets +
        point.completedTickets,

      cancelledTickets:
        totals.cancelledTickets +
        point.cancelledTickets,
    }),
    {
      totalTickets: 0,
      startedTickets: 0,
      completedTickets: 0,
      cancelledTickets: 0,
    },
  );
};