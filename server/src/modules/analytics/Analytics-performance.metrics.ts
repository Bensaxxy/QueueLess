import { ANALYTICS_CONFIG } from "./analytics.constants";

import { normalizeHistoricalMetrics } from "./analytics.metrics";

import { isValidAnalyticsCount } from "./analytics.utils";

import type {
  AnalyticsHistoricalAggregation,
  AnalyticsPerformanceItem,
  AnalyticsSortField,
  AnalyticsSortOrder,
} from "./analytics.types";

import type {
  AnalyticsGroupedCountAggregation,
  AnalyticsGroupedDurationAggregation,
  AnalyticsPerformanceAggregation,
  AnalyticsPerformanceNormalizationOptions,
  NormalizedAnalyticsPerformance,
} from "./analytics-performance.types";

// --------------------------------------------------
// Normalize a resource identifier
// --------------------------------------------------

const normalizeResourceId = (value: unknown): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  const id = String(value);

  return /^[a-fA-F0-9]{24}$/.test(id) ? id.toLowerCase() : null;
};

// --------------------------------------------------
// Create an empty resource aggregation
// --------------------------------------------------

const createEmptyResourceAggregation = (): AnalyticsHistoricalAggregation => ({
  totalTickets: [],

  startedTickets: [],

  completedTickets: [],

  cancelledTickets: [],

  waitingDuration: [],

  serviceDuration: [],

  turnaroundDuration: [],
});

// --------------------------------------------------
// Supported count aggregation fields
// --------------------------------------------------

type CountAggregationField =
  | "totalTickets"
  | "startedTickets"
  | "completedTickets"
  | "cancelledTickets";

// --------------------------------------------------
// Supported duration aggregation fields
// --------------------------------------------------

type DurationAggregationField =
  | "waitingDuration"
  | "serviceDuration"
  | "turnaroundDuration";

// --------------------------------------------------
// Get or create a resource aggregation
// --------------------------------------------------

const getResourceAggregation = (
  resources: Map<string, AnalyticsHistoricalAggregation>,

  resourceId: string,
): AnalyticsHistoricalAggregation => {
  const existing = resources.get(resourceId);

  if (existing) {
    return existing;
  }

  const aggregation = createEmptyResourceAggregation();

  resources.set(
    resourceId,

    aggregation,
  );

  return aggregation;
};

// --------------------------------------------------
// Merge grouped count aggregation results
// --------------------------------------------------

const mergeGroupedCounts = (
  resources: Map<string, AnalyticsHistoricalAggregation>,

  field: CountAggregationField,

  results: readonly AnalyticsGroupedCountAggregation[] | undefined,
): void => {
  for (const result of results ?? []) {
    const resourceId = normalizeResourceId(result._id);

    if (!resourceId || !isValidAnalyticsCount(result.count)) {
      throw new Error("Invalid grouped analytics count.");
    }

    const aggregation = getResourceAggregation(
      resources,

      resourceId,
    );

    const existingCount = aggregation[field][0]?.count ?? 0;

    const count = existingCount + result.count;

    if (!isValidAnalyticsCount(count)) {
      throw new Error(
        "Grouped analytics count exceeds the supported numeric range.",
      );
    }

    aggregation[field] = [
      {
        count,
      },
    ];
  }
};

// --------------------------------------------------
// Merge grouped duration aggregation results
// --------------------------------------------------

const mergeGroupedDurations = (
  resources: Map<string, AnalyticsHistoricalAggregation>,

  field: DurationAggregationField,

  results: readonly AnalyticsGroupedDurationAggregation[] | undefined,
): void => {
  for (const result of results ?? []) {
    const resourceId = normalizeResourceId(result._id);

    if (
      !resourceId ||
      !Number.isFinite(result.totalDurationMs) ||
      result.totalDurationMs < 0 ||
      !isValidAnalyticsCount(result.sampleCount) ||
      result.sampleCount === 0
    ) {
      throw new Error("Invalid grouped analytics duration.");
    }

    const aggregation = getResourceAggregation(
      resources,

      resourceId,
    );

    const existing = aggregation[field][0];

    const totalDurationMs =
      (existing?.totalDurationMs ?? 0) + result.totalDurationMs;

    const sampleCount = (existing?.sampleCount ?? 0) + result.sampleCount;

    if (
      !Number.isFinite(totalDurationMs) ||
      !isValidAnalyticsCount(sampleCount)
    ) {
      throw new Error(
        "Grouped analytics duration exceeds the supported numeric range.",
      );
    }

    aggregation[field] = [
      {
        totalDurationMs,

        sampleCount,
      },
    ];
  }
};

// --------------------------------------------------
// Build a resource aggregation lookup map
// --------------------------------------------------

export const createPerformanceAggregationMap = (
  result: AnalyticsPerformanceAggregation | null | undefined,
): Map<string, AnalyticsHistoricalAggregation> => {
  const resources = new Map<string, AnalyticsHistoricalAggregation>();

  mergeGroupedCounts(
    resources,

    "totalTickets",

    result?.totalTickets,
  );

  mergeGroupedCounts(
    resources,

    "startedTickets",

    result?.startedTickets,
  );

  mergeGroupedCounts(
    resources,

    "completedTickets",

    result?.completedTickets,
  );

  mergeGroupedCounts(
    resources,

    "cancelledTickets",

    result?.cancelledTickets,
  );

  mergeGroupedDurations(
    resources,

    "waitingDuration",

    result?.waitingDuration,
  );

  mergeGroupedDurations(
    resources,

    "serviceDuration",

    result?.serviceDuration,
  );

  mergeGroupedDurations(
    resources,

    "turnaroundDuration",

    result?.turnaroundDuration,
  );

  return resources;
};

// --------------------------------------------------
// Extract a sortable metric value
// --------------------------------------------------

export const getPerformanceSortValue = (
  item: AnalyticsPerformanceItem,

  sortBy: AnalyticsSortField,
): number | null => {
  switch (sortBy) {
    case "totalTickets":
      return item.metrics.totalTickets;

    case "completedTickets":
      return item.metrics.completedTickets;

    case "cancelledTickets":
      return item.metrics.cancelledTickets;

    case "averageWaitingTime":
      return item.metrics.averageWaitingTime.averageSeconds;

    case "averageServiceTime":
      return item.metrics.averageServiceTime.averageSeconds;

    case "averageTurnaroundTime":
      return item.metrics.averageTurnaroundTime.averageSeconds;

    case "completionRate":
      return item.metrics.completionRate;

    default:
      throw new Error("Unsupported analytics performance sort field.");
  }
};

// --------------------------------------------------
// Deterministic resource name comparison
// --------------------------------------------------

const compareResourceNames = (
  first: AnalyticsPerformanceItem,

  second: AnalyticsPerformanceItem,
): number => {
  const nameComparison = first.name.localeCompare(
    second.name,

    "en",

    {
      sensitivity: "base",

      numeric: true,
    },
  );

  if (nameComparison !== 0) {
    return nameComparison;
  }

  return first.id.localeCompare(second.id);
};

// --------------------------------------------------
// Compare two performance resources
// --------------------------------------------------

export const comparePerformanceItems = (
  first: AnalyticsPerformanceItem,

  second: AnalyticsPerformanceItem,

  sortBy: AnalyticsSortField,

  sortOrder: AnalyticsSortOrder,
): number => {
  const firstValue = getPerformanceSortValue(
    first,

    sortBy,
  );

  const secondValue = getPerformanceSortValue(
    second,

    sortBy,
  );

  // Missing metrics always appear last.

  if (firstValue === null && secondValue === null) {
    return compareResourceNames(
      first,

      second,
    );
  }

  if (firstValue === null) {
    return 1;
  }

  if (secondValue === null) {
    return -1;
  }

  // Apply the selected sort direction.

  const difference =
    sortOrder === "asc" ? firstValue - secondValue : secondValue - firstValue;

  if (difference !== 0) {
    return difference;
  }

  // Ensure stable ordering when metrics are equal.

  return compareResourceNames(
    first,

    second,
  );
};

// --------------------------------------------------
// Validate the requested performance limit
// --------------------------------------------------

const validatePerformanceLimit = (limit: number): void => {
  const maxLimit = Math.max(
    ANALYTICS_CONFIG.MAX_QUEUE_COMPARISON_LIMIT,

    ANALYTICS_CONFIG.MAX_SERVICE_COMPARISON_LIMIT,
  );

  if (!Number.isSafeInteger(limit) || limit < 1 || limit > maxLimit) {
    throw new Error("Invalid analytics performance limit.");
  }
};

// --------------------------------------------------
// Normalize resource performance
// --------------------------------------------------

export const normalizeAnalyticsPerformance = (
  result: AnalyticsPerformanceAggregation | null | undefined,

  options: AnalyticsPerformanceNormalizationOptions,
): NormalizedAnalyticsPerformance => {
  const {
    resources,

    sortBy,

    sortOrder,

    limit,
  } = options;

  validatePerformanceLimit(limit);

  const aggregationMap = createPerformanceAggregationMap(result);

  const items: AnalyticsPerformanceItem[] = [];

  const processedIds = new Set<string>();

  // Only include resources supplied by the
  // authorized analytics service.

  for (const resource of resources) {
    const resourceId = normalizeResourceId(resource.id);

    if (!resourceId) {
      throw new Error("Invalid analytics resource identifier.");
    }

    if (processedIds.has(resourceId)) {
      continue;
    }

    processedIds.add(resourceId);

    const aggregation = aggregationMap.get(resourceId);

    items.push({
      id: resourceId,

      name: resource.name,

      isActive: resource.isActive,

      metrics: normalizeHistoricalMetrics(aggregation),
    });
  }

  // Sort the complete resource collection
  // before applying the result limit.

  items.sort((first, second) =>
    comparePerformanceItems(
      first,

      second,

      sortBy,

      sortOrder,
    ),
  );

  return {
    totalItems: items.length,

    items: items.slice(0, limit),
  };
};
