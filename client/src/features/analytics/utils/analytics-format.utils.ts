import {
  ANALYTICS_CONFIG,
  ANALYTICS_DATE_RANGE_OPTIONS,
  ANALYTICS_METRIC_DEFINITIONS,
} from "../constants/analytics.constants";

import type {
  AnalyticsDateRange,
  AnalyticsDurationMetric,
  AnalyticsHistoricalMetrics,
  AnalyticsMetricKey,
  AnalyticsMetadata,
  AnalyticsPeriod,
} from "../types/analytics.types";

import { isValidAnalyticsTimezone } from "./analytics-date.utils";

// --------------------------------------------------
// Missing metric placeholder
// --------------------------------------------------

export const ANALYTICS_EMPTY_VALUE = "—";

// --------------------------------------------------
// Default display locale
// --------------------------------------------------

const DEFAULT_LOCALE = "en-US";

// --------------------------------------------------
// Numeric validation
// --------------------------------------------------

const isValidNumber = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

// --------------------------------------------------
// Format analytics count
// --------------------------------------------------

export const formatAnalyticsNumber = (
  value: number | null | undefined,

  locale = DEFAULT_LOCALE,
): string => {
  if (!isValidNumber(value) || value < 0) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(value);
};

// --------------------------------------------------
// Format compact analytics count
// --------------------------------------------------

export const formatCompactAnalyticsNumber = (
  value: number | null | undefined,

  locale = DEFAULT_LOCALE,
): string => {
  if (!isValidNumber(value) || value < 0) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return new Intl.NumberFormat(locale, {
    notation: "compact",

    maximumFractionDigits: 1,
  }).format(value);
};

// --------------------------------------------------
// Format percentage
// --------------------------------------------------

export const formatAnalyticsPercentage = (
  value: number | null | undefined,

  decimalPlaces = ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,

  locale = DEFAULT_LOCALE,
): string => {
  if (!isValidNumber(value)) {
    return ANALYTICS_EMPTY_VALUE;
  }

  // Backend percentages are already represented
  // on a scale of 0 to 100.

  return new Intl.NumberFormat(locale, {
    style: "percent",

    minimumFractionDigits: 0,

    maximumFractionDigits: decimalPlaces,
  }).format(value / 100);
};

// --------------------------------------------------
// Format duration in seconds
// --------------------------------------------------

export const formatAnalyticsDuration = (
  seconds: number | null | undefined,
): string => {
  if (!isValidNumber(seconds) || seconds < 0) {
    return ANALYTICS_EMPTY_VALUE;
  }

  if (seconds === 0) {
    return "0s";
  }

  if (seconds < 1) {
    return "<1s";
  }

  const totalSeconds = Math.round(seconds);

  const days = Math.floor(totalSeconds / 86_400);

  const hours = Math.floor((totalSeconds % 86_400) / 3600);

  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const remainingSeconds = totalSeconds % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }

  if (minutes > 0) {
    return remainingSeconds > 0
      ? `${minutes}m ${remainingSeconds}s`
      : `${minutes}m`;
  }

  return `${remainingSeconds}s`;
};

// --------------------------------------------------
// Format duration metric
// --------------------------------------------------

export const formatAnalyticsDurationMetric = (
  metric: AnalyticsDurationMetric,
): string => {
  if (metric.sampleCount <= 0) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return formatAnalyticsDuration(metric.averageSeconds);
};

// --------------------------------------------------
// Format duration sample count
// --------------------------------------------------

export const formatAnalyticsSampleCount = (
  sampleCount: number,

  locale = DEFAULT_LOCALE,
): string => {
  if (sampleCount <= 0) {
    return "No measured tickets";
  }

  const count = formatAnalyticsNumber(sampleCount, locale);

  return sampleCount === 1
    ? `Based on ${count} ticket`
    : `Based on ${count} tickets`;
};

// --------------------------------------------------
// Extract numeric metric value
// --------------------------------------------------

export const getAnalyticsMetricValue = (
  metrics: AnalyticsHistoricalMetrics,

  key: AnalyticsMetricKey,
): number | null => {
  const value = metrics[key];

  if (typeof value === "object" && value !== null) {
    return value.sampleCount > 0 ? value.averageSeconds : null;
  }

  return value;
};

// --------------------------------------------------
// Format analytics metric value
// --------------------------------------------------

export const formatAnalyticsMetricValue = (
  metrics: AnalyticsHistoricalMetrics,

  key: AnalyticsMetricKey,

  locale = DEFAULT_LOCALE,
): string => {
  const definition = ANALYTICS_METRIC_DEFINITIONS[key];

  const value = getAnalyticsMetricValue(metrics, key);

  switch (definition.format) {
    case "number":
      return formatAnalyticsNumber(value, locale);

    case "duration":
      return formatAnalyticsDuration(value);

    case "percentage":
      return formatAnalyticsPercentage(
        value,
        ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,
        locale,
      );
  }
};

// --------------------------------------------------
// Resolve safe display timezone
// --------------------------------------------------

const getDisplayTimezone = (timezone: string): string =>
  isValidAnalyticsTimezone(timezone)
    ? timezone
    : ANALYTICS_CONFIG.DEFAULT_TIMEZONE;

// --------------------------------------------------
// Format analytics date
// --------------------------------------------------

export const formatAnalyticsDate = (
  value: string,

  timezone: string,

  locale = DEFAULT_LOCALE,
): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat(locale, {
    timeZone: getDisplayTimezone(timezone),

    year: "numeric",

    month: "short",

    day: "numeric",
  }).format(date);
};

// --------------------------------------------------
// Format analytics reporting period
// --------------------------------------------------

export const formatAnalyticsPeriod = (
  period: AnalyticsPeriod,

  timezone: string,

  locale = DEFAULT_LOCALE,
): string => {
  const start = new Date(period.startDate);

  const endExclusive = new Date(period.endDateExclusive);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(endExclusive.getTime()) ||
    endExclusive.getTime() < start.getTime()
  ) {
    return ANALYTICS_EMPTY_VALUE;
  }

  // The backend uses an exclusive end boundary.
  // Subtract one millisecond to display the final
  // included calendar date.

  const end = new Date(
    Math.max(
      start.getTime(),

      endExclusive.getTime() - 1,
    ),
  );

  const formattedStart = formatAnalyticsDate(
    start.toISOString(),
    timezone,
    locale,
  );

  const formattedEnd = formatAnalyticsDate(end.toISOString(), timezone, locale);

  if (formattedStart === formattedEnd) {
    return formattedStart;
  }

  return `${formattedStart} – ${formattedEnd}`;
};

// --------------------------------------------------
// Format selected date range label
// --------------------------------------------------

export const formatAnalyticsRangeLabel = (range: AnalyticsDateRange): string =>
  ANALYTICS_DATE_RANGE_OPTIONS.find((option) => option.value === range)
    ?.label ?? "Reporting period";

// --------------------------------------------------
// Format reporting metadata
// --------------------------------------------------

export const formatAnalyticsReportingPeriod = (
  metadata: AnalyticsMetadata,

  locale = DEFAULT_LOCALE,
): string =>
  formatAnalyticsPeriod(
    metadata.currentPeriod,

    metadata.timezone,

    locale,
  );

// --------------------------------------------------
// Format previous reporting period
// --------------------------------------------------

export const formatAnalyticsPreviousPeriod = (
  metadata: AnalyticsMetadata,

  locale = DEFAULT_LOCALE,
): string =>
  formatAnalyticsPeriod(
    metadata.previousPeriod,

    metadata.timezone,

    locale,
  );

// --------------------------------------------------
// Format analytics generation time
// --------------------------------------------------

export const formatAnalyticsUpdatedAt = (
  value: string,

  timezone: string,

  locale = DEFAULT_LOCALE,
): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return new Intl.DateTimeFormat(locale, {
    timeZone: getDisplayTimezone(timezone),

    month: "short",

    day: "numeric",

    hour: "numeric",

    minute: "2-digit",
  }).format(date);
};

// --------------------------------------------------
// Format peak arrival hour
// --------------------------------------------------

export const formatAnalyticsHour = (
  hour: number,

  locale = DEFAULT_LOCALE,
): string => {
  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour >= ANALYTICS_CONFIG.HOURS_PER_DAY
  ) {
    return ANALYTICS_EMPTY_VALUE;
  }

  const date = new Date(Date.UTC(2000, 0, 1, hour));

  return new Intl.DateTimeFormat(locale, {
    timeZone: "UTC",

    hour: "numeric",

    minute: "2-digit",
  }).format(date);
};

// --------------------------------------------------
// Format peak arrival hour range
// --------------------------------------------------

export const formatAnalyticsHourRange = (
  hour: number,

  locale = DEFAULT_LOCALE,
): string => {
  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour >= ANALYTICS_CONFIG.HOURS_PER_DAY
  ) {
    return ANALYTICS_EMPTY_VALUE;
  }

  const nextHour = (hour + 1) % ANALYTICS_CONFIG.HOURS_PER_DAY;

  return (
    `${formatAnalyticsHour(hour, locale)} – ` +
    formatAnalyticsHour(nextHour, locale)
  );
};
