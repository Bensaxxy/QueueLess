import { DateTime } from "luxon";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_TIME,
  ANALYTICS_BUCKET_LIMITS,
  ANALYTICS_ERROR_CODES,
} from "./analytics.constants";

import type {
  AnalyticsQuery,
  AnalyticsInterval,
  AnalyticsDateWindow,
  AnalyticsDurationMetric,
  AnalyticsHistoricalMetrics,
  AnalyticsMetricComparison,
  AnalyticsMetricDirection,
  AnalyticsComparisons,
  AnalyticsMetadata,
  AnalyticsReportingBucket,
  ResolvedAnalyticsDateRange,
  ResolvedAnalyticsInterval,
} from "./analytics.types";

// --------------------------------------------------
// Analytics utility errors
// --------------------------------------------------

export class AnalyticsUtilityError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);

    this.name = "AnalyticsUtilityError";
  }
}

// --------------------------------------------------
// Numeric validation
// --------------------------------------------------

export const isValidAnalyticsNumber = (value: unknown): value is number => {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
};

export const isValidAnalyticsCount = (value: unknown): value is number => {
  return isValidAnalyticsNumber(value) && Number.isSafeInteger(value);
};

// --------------------------------------------------
// Numeric rounding
// --------------------------------------------------

export const roundAnalyticsNumber = (
  value: number,
  decimalPlaces = 2,
): number => {
  if (!Number.isFinite(value)) {
    throw new RangeError("Cannot round an invalid analytics number.");
  }

  const rounded = Number(value.toFixed(decimalPlaces));

  return Object.is(rounded, -0) ? 0 : rounded;
};

// --------------------------------------------------
// Safe percentage calculation
// --------------------------------------------------

export const calculatePercentage = (
  numerator: number,
  denominator: number,
): number | null => {
  if (
    !isValidAnalyticsNumber(numerator) ||
    !isValidAnalyticsNumber(denominator) ||
    denominator === 0
  ) {
    return null;
  }

  const percentage = (numerator / denominator) * 100;

  if (!Number.isFinite(percentage)) {
    return null;
  }

  return roundAnalyticsNumber(
    percentage,
    ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,
  );
};

// --------------------------------------------------
// Duration calculation
// --------------------------------------------------

export const calculateDurationMetric = (
  totalDurationMs: number,
  sampleCount: number,
): AnalyticsDurationMetric => {
  if (
    !isValidAnalyticsNumber(totalDurationMs) ||
    !isValidAnalyticsCount(sampleCount) ||
    sampleCount === 0
  ) {
    return {
      averageSeconds: null,

      sampleCount: 0,
    };
  }

  const averageSeconds =
    totalDurationMs / sampleCount / ANALYTICS_TIME.SECOND_MS;

  return {
    averageSeconds: roundAnalyticsNumber(
      averageSeconds,
      ANALYTICS_CONFIG.DURATION_DECIMAL_PLACES,
    ),

    sampleCount,
  };
};

// --------------------------------------------------
// Empty duration metric
// --------------------------------------------------

export const createEmptyDurationMetric = (): AnalyticsDurationMetric => ({
  averageSeconds: null,

  sampleCount: 0,
});

// --------------------------------------------------
// Empty historical metrics
// --------------------------------------------------

export const createEmptyHistoricalMetrics = (): AnalyticsHistoricalMetrics => ({
  totalTickets: 0,

  startedTickets: 0,

  completedTickets: 0,

  cancelledTickets: 0,

  resolvedTickets: 0,

  averageWaitingTime: createEmptyDurationMetric(),

  averageServiceTime: createEmptyDurationMetric(),

  averageTurnaroundTime: createEmptyDurationMetric(),

  completionRate: null,

  cancellationRate: null,
});

// --------------------------------------------------
// Metric comparison
// --------------------------------------------------

export const calculateMetricComparison = (
  current: number | null,
  previous: number | null,
): AnalyticsMetricComparison => {
  if (!isValidAnalyticsNumber(current) || !isValidAnalyticsNumber(previous)) {
    return {
      current,

      previous,

      difference: null,

      percentageChange: null,

      direction: "unavailable",
    };
  }

  const difference = roundAnalyticsNumber(current - previous);

  let direction: AnalyticsMetricDirection = "unchanged";

  if (difference > 0) {
    direction = "increase";
  } else if (difference < 0) {
    direction = "decrease";
  }

  const percentageChange =
    previous === 0
      ? null
      : roundAnalyticsNumber(
          ((current - previous) / previous) * 100,
          ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,
        );

  return {
    current,

    previous,

    difference,

    percentageChange,

    direction,
  };
};

// --------------------------------------------------
// Historical metric comparisons
// --------------------------------------------------

export const calculateAnalyticsComparisons = (
  current: AnalyticsHistoricalMetrics,
  previous: AnalyticsHistoricalMetrics,
): AnalyticsComparisons => ({
  totalTickets: calculateMetricComparison(
    current.totalTickets,
    previous.totalTickets,
  ),

  startedTickets: calculateMetricComparison(
    current.startedTickets,
    previous.startedTickets,
  ),

  completedTickets: calculateMetricComparison(
    current.completedTickets,
    previous.completedTickets,
  ),

  cancelledTickets: calculateMetricComparison(
    current.cancelledTickets,
    previous.cancelledTickets,
  ),

  averageWaitingTime: calculateMetricComparison(
    current.averageWaitingTime.averageSeconds,
    previous.averageWaitingTime.averageSeconds,
  ),

  averageServiceTime: calculateMetricComparison(
    current.averageServiceTime.averageSeconds,
    previous.averageServiceTime.averageSeconds,
  ),

  averageTurnaroundTime: calculateMetricComparison(
    current.averageTurnaroundTime.averageSeconds,
    previous.averageTurnaroundTime.averageSeconds,
  ),

  completionRate: calculateMetricComparison(
    current.completionRate,
    previous.completionRate,
  ),

  cancellationRate: calculateMetricComparison(
    current.cancellationRate,
    previous.cancellationRate,
  ),
});

// --------------------------------------------------
// Date helpers
// --------------------------------------------------

const earlierDate = (first: DateTime, second: DateTime): DateTime => {
  return first.toMillis() <= second.toMillis() ? first : second;
};

const toDateWindow = (
  start: DateTime,
  endExclusive: DateTime,
): AnalyticsDateWindow => ({
  start: start.toUTC().toJSDate(),

  endExclusive: endExclusive.toUTC().toJSDate(),
});

const getCalendarDays = (start: DateTime, endExclusive: DateTime): number => {
  const startDay = DateTime.fromISO(start.toISODate()!, { zone: "UTC" });

  const endDay = DateTime.fromISO(endExclusive.toISODate()!, { zone: "UTC" });

  return Math.round(endDay.diff(startDay, "days").days);
};

// --------------------------------------------------
// Resolve analytics date range
// --------------------------------------------------

export const resolveAnalyticsDateRange = (
  query: AnalyticsQuery,
  referenceDate = new Date(),
): ResolvedAnalyticsDateRange => {
  const now = DateTime.fromJSDate(referenceDate, {
    zone: query.timezone,
  });

  if (!now.isValid) {
    throw new AnalyticsUtilityError(
      ANALYTICS_ERROR_CODES.INVALID_TIMEZONE,

      "Unable to resolve the reporting timezone or reference date.",
    );
  }

  const today = now.startOf("day");

  const tomorrow = today.plus({
    days: 1,
  });

  let start: DateTime;

  let scheduledEnd: DateTime;

  let previousStart: DateTime;

  let previousScheduledEnd: DateTime;

  switch (query.range) {
    // ----------------------------------------------
    // Today
    // ----------------------------------------------

    case "today": {
      start = today;

      scheduledEnd = tomorrow;

      previousStart = today.minus({
        days: 1,
      });

      previousScheduledEnd = today;

      break;
    }

    // ----------------------------------------------
    // Yesterday
    // ----------------------------------------------

    case "yesterday": {
      start = today.minus({
        days: 1,
      });

      scheduledEnd = today;

      previousStart = start.minus({
        days: 1,
      });

      previousScheduledEnd = start;

      break;
    }

    // ----------------------------------------------
    // Rolling calendar periods
    // ----------------------------------------------

    case "last_7_days":
    case "last_30_days":
    case "last_90_days": {
      const days =
        query.range === "last_7_days"
          ? 7
          : query.range === "last_30_days"
            ? 30
            : 90;

      start = today.minus({
        days: days - 1,
      });

      scheduledEnd = tomorrow;

      previousStart = start.minus({
        days,
      });

      previousScheduledEnd = start;

      break;
    }

    // ----------------------------------------------
    // Current month
    // ----------------------------------------------

    case "this_month": {
      start = now.startOf("month");

      scheduledEnd = start.plus({
        months: 1,
      });

      previousStart = start.minus({
        months: 1,
      });

      previousScheduledEnd = start;

      break;
    }

    // ----------------------------------------------
    // Previous month
    // ----------------------------------------------

    case "last_month": {
      scheduledEnd = now.startOf("month");

      start = scheduledEnd.minus({
        months: 1,
      });

      previousStart = start.minus({
        months: 1,
      });

      previousScheduledEnd = start;

      break;
    }

    // ----------------------------------------------
    // Current year
    // ----------------------------------------------

    case "this_year": {
      start = now.startOf("year");

      scheduledEnd = start.plus({
        years: 1,
      });

      previousStart = start.minus({
        years: 1,
      });

      previousScheduledEnd = start;

      break;
    }

    // ----------------------------------------------
    // Custom calendar range
    // ----------------------------------------------

    case "custom": {
      if (!query.startDate || !query.endDate) {
        throw new AnalyticsUtilityError(
          ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

          "Custom date ranges require a start date and end date.",
        );
      }

      start = DateTime.fromISO(query.startDate, {
        zone: query.timezone,
      }).startOf("day");

      const selectedEnd = DateTime.fromISO(query.endDate, {
        zone: query.timezone,
      }).startOf("day");

      if (
        !start.isValid ||
        !selectedEnd.isValid ||
        start.toISODate() !== query.startDate ||
        selectedEnd.toISODate() !== query.endDate ||
        start.toMillis() > selectedEnd.toMillis() ||
        selectedEnd.toMillis() > today.toMillis()
      ) {
        throw new AnalyticsUtilityError(
          ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

          "The selected custom date range is invalid.",
        );
      }

      scheduledEnd = selectedEnd.plus({
        days: 1,
      });

      const days = getCalendarDays(start, scheduledEnd);

      previousStart = start.minus({
        days,
      });

      previousScheduledEnd = start;

      break;
    }

    default: {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

        "Unsupported analytics date range.",
      );
    }
  }

  // ----------------------------------------------
  // Validate the resolved period
  // ----------------------------------------------

  const calendarDays = getCalendarDays(start, scheduledEnd);

  if (!Number.isSafeInteger(calendarDays) || calendarDays < 1) {
    throw new AnalyticsUtilityError(
      ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

      "The analytics date range is invalid.",
    );
  }

  if (calendarDays > ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS) {
    throw new AnalyticsUtilityError(
      ANALYTICS_ERROR_CODES.DATE_RANGE_TOO_LARGE,

      `Analytics date ranges cannot exceed ${ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS} days.`,
    );
  }

  // ----------------------------------------------
  // Exclude future reporting time
  // ----------------------------------------------

  const endExclusive = earlierDate(scheduledEnd, now);

  const isPartialPeriod = endExclusive.toMillis() < scheduledEnd.toMillis();

  let previousEndExclusive = previousScheduledEnd;

  // ----------------------------------------------
  // Match the elapsed reporting portion
  // ----------------------------------------------

  if (isPartialPeriod) {
    const elapsedCalendarDays = getCalendarDays(
      start,
      endExclusive.startOf("day"),
    );

    const equivalentPreviousTime = previousStart
      .plus({
        days: elapsedCalendarDays,
      })
      .set({
        hour: endExclusive.hour,

        minute: endExclusive.minute,

        second: endExclusive.second,

        millisecond: endExclusive.millisecond,
      });

    previousEndExclusive = earlierDate(
      equivalentPreviousTime,
      previousScheduledEnd,
    );
  }

  return {
    range: query.range,

    timezone: query.timezone,

    current: toDateWindow(start, endExclusive),

    previous: toDateWindow(previousStart, previousEndExclusive),

    calendarDays,

    isPartialPeriod,

    generatedAt: now.toUTC().toJSDate(),
  };
};

// --------------------------------------------------
// Serialize analytics metadata
// --------------------------------------------------

export const createAnalyticsMetadata = (
  query: AnalyticsQuery,
  resolvedRange: ResolvedAnalyticsDateRange,
): AnalyticsMetadata => ({
  range: resolvedRange.range,

  timezone: resolvedRange.timezone,

  currentPeriod: {
    startDate: resolvedRange.current.start.toISOString(),

    endDateExclusive: resolvedRange.current.endExclusive.toISOString(),
  },

  previousPeriod: {
    startDate: resolvedRange.previous.start.toISOString(),

    endDateExclusive: resolvedRange.previous.endExclusive.toISOString(),
  },

  calendarDays: resolvedRange.calendarDays,

  isPartialPeriod: resolvedRange.isPartialPeriod,

  queueId: query.queueId ?? null,

  serviceId: query.serviceId ?? null,

  generatedAt: resolvedRange.generatedAt.toISOString(),
});

// --------------------------------------------------
// MongoDB date range filter
// --------------------------------------------------

export const createAnalyticsDateFilter = (window: AnalyticsDateWindow) => ({
  $gte: window.start,

  $lt: window.endExclusive,
});

// --------------------------------------------------
// Automatic interval selection
// --------------------------------------------------

export const resolveAnalyticsInterval = (
  interval: AnalyticsInterval,
  dateRange: ResolvedAnalyticsDateRange,
): ResolvedAnalyticsInterval => {
  if (interval !== "auto") {
    return interval;
  }

  const days = dateRange.calendarDays;

  if (days <= 1) {
    return "hour";
  }

  if (days <= 31) {
    return "day";
  }

  if (days <= 90) {
    return "week";
  }

  return "month";
};

// --------------------------------------------------
// Reporting bucket boundaries
// --------------------------------------------------

const getBucketStart = (
  date: DateTime,
  interval: ResolvedAnalyticsInterval,
): DateTime => {
  switch (interval) {
    case "hour":
      return date.startOf("hour");

    case "day":
      return date.startOf("day");

    case "week":
      return date.startOf("week");

    case "month":
      return date.startOf("month");
  }
};

const getNextBucket = (
  date: DateTime,
  interval: ResolvedAnalyticsInterval,
): DateTime => {
  switch (interval) {
    case "hour":
      return date.plus({
        hours: 1,
      });

    case "day":
      return date.plus({ days: 1 }).startOf("day");

    case "week":
      return date.plus({ weeks: 1 }).startOf("week");

    case "month":
      return date.plus({ months: 1 }).startOf("month");
  }
};

// --------------------------------------------------
// Reporting bucket labels
// --------------------------------------------------

const getBucketLabel = (
  date: DateTime,
  interval: ResolvedAnalyticsInterval,
): string => {
  const localized = date.setLocale("en");

  switch (interval) {
    case "hour":
      return localized.toFormat("dd MMM, HH:mm ZZ");

    case "day":
      return localized.toFormat("dd MMM");

    case "week":
      return `Week of ${localized.toFormat("dd MMM")}`;

    case "month":
      return localized.toFormat("MMM yyyy");
  }
};

// --------------------------------------------------
// Generate reporting buckets
// --------------------------------------------------

export const generateAnalyticsBuckets = (
  window: AnalyticsDateWindow,
  timezone: string,
  interval: ResolvedAnalyticsInterval,
): AnalyticsReportingBucket[] => {
  const start = DateTime.fromJSDate(window.start, {
    zone: timezone,
  });

  const end = DateTime.fromJSDate(window.endExclusive, {
    zone: timezone,
  });

  if (!start.isValid || !end.isValid || start.toMillis() > end.toMillis()) {
    throw new AnalyticsUtilityError(
      ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

      "Unable to generate reporting buckets for the selected period.",
    );
  }

  if (start.toMillis() === end.toMillis()) {
    return [];
  }

  const buckets: AnalyticsReportingBucket[] = [];

  const maxBuckets = ANALYTICS_BUCKET_LIMITS[interval];

  let cursor = getBucketStart(start, interval);

  while (cursor.toMillis() < end.toMillis()) {
    if (buckets.length >= maxBuckets) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.BUCKET_LIMIT_EXCEEDED,

        `The selected interval exceeds the maximum of ${maxBuckets} reporting buckets. Select a larger interval.`,
      );
    }

    const next = getNextBucket(cursor, interval);

    if (!next.isValid || next.toMillis() <= cursor.toMillis()) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.INVALID_INTERVAL,

        "Unable to advance the reporting interval.",
      );
    }

    const effectiveStart =
      cursor.toMillis() < start.toMillis() ? start : cursor;

    const effectiveEnd = earlierDate(next, end);

    buckets.push({
      key: cursor.toUTC().toISO()!,

      start: effectiveStart.toUTC().toJSDate(),

      endExclusive: effectiveEnd.toUTC().toJSDate(),

      label: getBucketLabel(cursor, interval),
    });

    cursor = next;
  }

  return buckets;
};

// --------------------------------------------------
// Peak hour labels
// --------------------------------------------------

export const formatAnalyticsHour = (hour: number): string => {
  if (
    !Number.isInteger(hour) ||
    hour < ANALYTICS_CONFIG.MIN_HOUR ||
    hour > ANALYTICS_CONFIG.MAX_HOUR
  ) {
    throw new RangeError("Invalid analytics reporting hour.");
  }

  return `${String(hour).padStart(2, "0")}:00`;
};
