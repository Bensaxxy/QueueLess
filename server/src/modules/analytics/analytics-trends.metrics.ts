import {
  calculateDurationMetric,
  createEmptyDurationMetric,
  generateAnalyticsBuckets,
  isValidAnalyticsCount,
  isValidAnalyticsNumber,
  AnalyticsUtilityError,
} from "./analytics.utils";

import { ANALYTICS_ERROR_CODES } from "./analytics.constants";

import type {
  AnalyticsBucketCountAggregation,
  AnalyticsBucketDurationAggregation,
  AnalyticsDateWindow,
  AnalyticsDurationMetric,
  AnalyticsReportingBucket,
  AnalyticsTrendPoint,
  ResolvedAnalyticsInterval,
} from "./analytics.types";

import type {
  AnalyticsTrendsAggregation,
  AnalyticsTrendDurationTotals,
  AnalyticsTrendLookupMaps,
} from "./analytics-trends.types";

// --------------------------------------------------
// Normalize MongoDB reporting bucket identifier
// --------------------------------------------------

export const normalizeAnalyticsBucketKey = (value: unknown): string | null => {
  if (!(value instanceof Date)) {
    return null;
  }

  if (!Number.isFinite(value.getTime())) {
    return null;
  }

  return value.toISOString();
};

// --------------------------------------------------
// Create a count lookup map
// --------------------------------------------------

export const createAnalyticsCountBucketMap = (
  results: readonly AnalyticsBucketCountAggregation[] | undefined,
): Map<string, number> => {
  const buckets = new Map<string, number>();

  for (const result of results ?? []) {
    const key = normalizeAnalyticsBucketKey(result._id);

    if (!key || !isValidAnalyticsCount(result.count)) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,

        "Invalid analytics count aggregation result.",
      );
    }

    const existingCount = buckets.get(key) ?? 0;

    const total = existingCount + result.count;

    if (!isValidAnalyticsCount(total)) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,

        "Analytics count exceeds the supported numeric range.",
      );
    }

    buckets.set(key, total);
  }

  return buckets;
};

// --------------------------------------------------
// Create a duration lookup map
// --------------------------------------------------

export const createAnalyticsDurationBucketMap = (
  results: readonly AnalyticsBucketDurationAggregation[] | undefined,
): Map<string, AnalyticsTrendDurationTotals> => {
  const buckets = new Map<string, AnalyticsTrendDurationTotals>();

  for (const result of results ?? []) {
    const key = normalizeAnalyticsBucketKey(result._id);

    if (
      !key ||
      !isValidAnalyticsNumber(result.totalDurationMs) ||
      !isValidAnalyticsCount(result.sampleCount) ||
      result.sampleCount === 0
    ) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,

        "Invalid analytics duration aggregation result.",
      );
    }

    const existing = buckets.get(key);

    const totalDurationMs =
      (existing?.totalDurationMs ?? 0) + result.totalDurationMs;

    const sampleCount = (existing?.sampleCount ?? 0) + result.sampleCount;

    if (
      !isValidAnalyticsNumber(totalDurationMs) ||
      !isValidAnalyticsCount(sampleCount)
    ) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,

        "Analytics duration exceeds the supported numeric range.",
      );
    }

    buckets.set(key, {
      totalDurationMs,

      sampleCount,
    });
  }

  return buckets;
};

// --------------------------------------------------
// Create all trend lookup maps
// --------------------------------------------------

export const createAnalyticsTrendLookupMaps = (
  result: AnalyticsTrendsAggregation | null | undefined,
): AnalyticsTrendLookupMaps => ({
  totalTickets: createAnalyticsCountBucketMap(result?.totalTickets),

  startedTickets: createAnalyticsCountBucketMap(result?.startedTickets),

  completedTickets: createAnalyticsCountBucketMap(result?.completedTickets),

  cancelledTickets: createAnalyticsCountBucketMap(result?.cancelledTickets),

  waitingDuration: createAnalyticsDurationBucketMap(result?.waitingDuration),

  serviceDuration: createAnalyticsDurationBucketMap(result?.serviceDuration),

  turnaroundDuration: createAnalyticsDurationBucketMap(
    result?.turnaroundDuration,
  ),
});

// --------------------------------------------------
// Extract a reporting bucket count
// --------------------------------------------------

const getBucketCount = (
  buckets: Map<string, number>,

  key: string,
): number => {
  return buckets.get(key) ?? 0;
};

// --------------------------------------------------
// Extract a reporting bucket duration
// --------------------------------------------------

const getBucketDuration = (
  buckets: Map<string, AnalyticsTrendDurationTotals>,

  key: string,
): AnalyticsDurationMetric => {
  const result = buckets.get(key);

  if (!result) {
    return createEmptyDurationMetric();
  }

  return calculateDurationMetric(
    result.totalDurationMs,

    result.sampleCount,
  );
};

// --------------------------------------------------
// Validate reporting bucket alignment
// --------------------------------------------------

const assertAnalyticsBucketAlignment = (
  buckets: readonly AnalyticsReportingBucket[],

  lookupMaps: AnalyticsTrendLookupMaps,
): void => {
  const expectedKeys = new Set(buckets.map((bucket) => bucket.key));

  for (const lookupMap of Object.values(lookupMaps)) {
    for (const key of lookupMap.keys()) {
      if (!expectedKeys.has(key)) {
        throw new AnalyticsUtilityError(
          ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,

          "MongoDB reporting buckets do not align with the requested reporting intervals.",
        );
      }
    }
  }
};

// --------------------------------------------------
// Create an individual trend point
// --------------------------------------------------

const createAnalyticsTrendPoint = (
  bucket: AnalyticsReportingBucket,

  lookupMaps: AnalyticsTrendLookupMaps,
): AnalyticsTrendPoint => ({
  key: bucket.key,

  label: bucket.label,

  startDate: bucket.start.toISOString(),

  endDateExclusive: bucket.endExclusive.toISOString(),

  totalTickets: getBucketCount(
    lookupMaps.totalTickets,

    bucket.key,
  ),

  startedTickets: getBucketCount(
    lookupMaps.startedTickets,

    bucket.key,
  ),

  completedTickets: getBucketCount(
    lookupMaps.completedTickets,

    bucket.key,
  ),

  cancelledTickets: getBucketCount(
    lookupMaps.cancelledTickets,

    bucket.key,
  ),

  averageWaitingTime: getBucketDuration(
    lookupMaps.waitingDuration,

    bucket.key,
  ),

  averageServiceTime: getBucketDuration(
    lookupMaps.serviceDuration,

    bucket.key,
  ),

  averageTurnaroundTime: getBucketDuration(
    lookupMaps.turnaroundDuration,

    bucket.key,
  ),
});

// --------------------------------------------------
// Normalize historical trend aggregation
// --------------------------------------------------

export const normalizeAnalyticsTrends = (
  result: AnalyticsTrendsAggregation | null | undefined,

  window: AnalyticsDateWindow,

  timezone: string,

  interval: ResolvedAnalyticsInterval,
): AnalyticsTrendPoint[] => {
  // Generate every expected reporting bucket.

  const buckets = generateAnalyticsBuckets(
    window,

    timezone,

    interval,
  );

  // Convert MongoDB results into lookup maps.

  const lookupMaps = createAnalyticsTrendLookupMaps(result);

  // Prevent unexpected timezone or bucket
  // mismatches from silently dropping records.

  assertAnalyticsBucketAlignment(
    buckets,

    lookupMaps,
  );

  // Merge actual data with the complete
  // chronological reporting intervals.

  return buckets.map((bucket) =>
    createAnalyticsTrendPoint(
      bucket,

      lookupMaps,
    ),
  );
};
