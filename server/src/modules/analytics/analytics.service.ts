import {
  ANALYTICS_CONFIG,
  ANALYTICS_ERROR_CODES,
} from "./analytics.constants";

import {
  resolveAnalyticsAccess,
  getAnalyticsQueueResources,
  getAnalyticsServiceResources,
} from "./analytics-access.service";

import { executeAnalyticsOperation } from "./analytics.errors";

import {
  executeTicketAggregation,
  executeSingleTicketAggregation,
  getAnalyticsQueueSummary,
} from "./analytics.repository";

import {
  AnalyticsUtilityError,
  resolveAnalyticsDateRange,
  createAnalyticsMetadata,
  calculateAnalyticsComparisons,
  resolveAnalyticsInterval,
  generateAnalyticsBuckets,
} from "./analytics.utils";

import {
  buildAnalyticsHistoricalPipeline,
  buildAnalyticsLiveActivityPipeline,
  buildAnalyticsStatusDistributionPipeline,
} from "./analytics.pipelines";

import {
  normalizeHistoricalMetrics,
  normalizeLiveActivity,
  normalizeStatusDistribution,
} from "./analytics.metrics";

import { buildAnalyticsTrendsPipeline } from "./analytics-trends.pipelines";

import { normalizeAnalyticsTrends } from "./analytics-trends.metrics";

import { buildAnalyticsPerformancePipeline } from "./analytics-performance.pipelines";

import { normalizeAnalyticsPerformance } from "./analytics-performance.metrics";

import { buildAnalyticsPeakHoursPipeline } from "./analytics-peak-hours.pipelines";

import { normalizeAnalyticsPeakHours } from "./analytics-peak-hours.metrics";

import type { AnalyticsAccessContext } from "./analytics-access.types";

import type { AnalyticsTrendsAggregation } from "./analytics-trends.types";

import type { AnalyticsPerformanceAggregation } from "./analytics-performance.types";

import type {
  AnalyticsQuery,
  AnalyticsTrendsQuery,
  AnalyticsComparisonQuery,
  AnalyticsDateWindow,
  AnalyticsMetadata,
  AnalyticsHistoricalMetrics,
  AnalyticsHistoricalAggregation,
  AnalyticsLiveActivity,
  AnalyticsStatusAggregation,
  AnalyticsHourAggregation,
  AnalyticsGroupBy,
  AnalyticsOverviewResponse,
  AnalyticsTrendsResponse,
  AnalyticsStatusDistributionResponse,
  AnalyticsPerformanceResponse,
  AnalyticsPeakHoursResponse,
  AnalyticsDashboardResponse,
  ResolvedAnalyticsDateRange,
} from "./analytics.types";

// --------------------------------------------------
// Internal analytics request context
// --------------------------------------------------

interface AnalyticsRequestContext {
  access: AnalyticsAccessContext;

  dateRange: ResolvedAnalyticsDateRange;

  metadata: AnalyticsMetadata;
}

// --------------------------------------------------
// Resolve authorized analytics request
// --------------------------------------------------

const resolveAnalyticsRequest = async (
  userId: string,

  query: AnalyticsQuery,
): Promise<AnalyticsRequestContext> => {
  // Resolve a single reference time for the request.

  const referenceDate = new Date();

  // Authorize the business and resource filters.

  const access = await resolveAnalyticsAccess(
    userId,

    {
      queueId: query.queueId,

      serviceId: query.serviceId,
    },
  );

  // Resolve current and previous reporting periods.

  const dateRange = resolveAnalyticsDateRange(
    query,

    referenceDate,
  );

  // Construct standardized reporting metadata.

  const metadata = createAnalyticsMetadata(
    query,

    dateRange,
  );

  return {
    access,

    dateRange,

    metadata,
  };
};

// --------------------------------------------------
// Retrieve historical metrics
// --------------------------------------------------

const getHistoricalMetrics = async (
  access: AnalyticsAccessContext,

  window: AnalyticsDateWindow,
): Promise<AnalyticsHistoricalMetrics> => {
  const pipeline = buildAnalyticsHistoricalPipeline({
    scope: access.scope,

    window,
  });

  const result =
    await executeSingleTicketAggregation<AnalyticsHistoricalAggregation>(
      pipeline,
    );

  return normalizeHistoricalMetrics(result);
};

// --------------------------------------------------
// Retrieve current live activity
// --------------------------------------------------

const getLiveActivity = async (
  access: AnalyticsAccessContext,
): Promise<AnalyticsLiveActivity> => {
  const pipeline = buildAnalyticsLiveActivityPipeline(access.scope);

  const results =
    await executeTicketAggregation<AnalyticsStatusAggregation>(pipeline);

  return normalizeLiveActivity(results);
};

// --------------------------------------------------
// Retrieve overview data
// --------------------------------------------------

const getOverviewData = async (
  context: AnalyticsRequestContext,
): Promise<AnalyticsOverviewResponse> => {
  const {
    access,

    dateRange,

    metadata,
  } = context;

  // Execute independent reporting operations.

  const [metrics, previousMetrics, liveActivity, queues] = await Promise.all([
    getHistoricalMetrics(
      access,

      dateRange.current,
    ),

    getHistoricalMetrics(
      access,

      dateRange.previous,
    ),

    getLiveActivity(access),

    getAnalyticsQueueSummary(access),
  ]);

  // Calculate current versus previous period metrics.

  const comparisons = calculateAnalyticsComparisons(
    metrics,

    previousMetrics,
  );

  return {
    metadata,

    metrics,

    previousMetrics,

    comparisons,

    liveActivity,

    queues,
  };
};

// --------------------------------------------------
// Analytics overview
// --------------------------------------------------

export const getAnalyticsOverview = async (
  userId: string,

  query: AnalyticsQuery,
): Promise<AnalyticsOverviewResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    return getOverviewData(context);
  });

// --------------------------------------------------
// Analytics trends
// --------------------------------------------------

export const getAnalyticsTrends = async (
  userId: string,

  query: AnalyticsTrendsQuery,
): Promise<AnalyticsTrendsResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    const {
      access,

      dateRange,

      metadata,
    } = context;

    // Resolve the reporting interval.

    const interval = resolveAnalyticsInterval(
      query.interval,

      dateRange,
    );

    // Generate reporting buckets before querying.
    // This also enforces the maximum bucket count.

    const buckets = generateAnalyticsBuckets(
      dateRange.current,

      dateRange.timezone,

      interval,
    );

    // Avoid unnecessary aggregation for an empty period.

    if (buckets.length === 0) {
      return {
        metadata,

        interval,

        points: [],
      };
    }

    // Build activity and duration trends.

    const pipeline = buildAnalyticsTrendsPipeline({
      scope: access.scope,

      window: dateRange.current,

      timezone: dateRange.timezone,

      interval,
    });

    const result =
      await executeSingleTicketAggregation<AnalyticsTrendsAggregation>(
        pipeline,
      );

    // Fill missing reporting buckets.

    const points = normalizeAnalyticsTrends(
      result,

      buckets,
    );

    return {
      metadata,

      interval,

      points,
    };
  });

// --------------------------------------------------
// Ticket status distribution
// --------------------------------------------------

export const getAnalyticsStatusDistribution = async (
  userId: string,

  query: AnalyticsQuery,
): Promise<AnalyticsStatusDistributionResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    const pipeline = buildAnalyticsStatusDistributionPipeline({
      scope: context.access.scope,

      window: context.dateRange.current,
    });

    const results =
      await executeTicketAggregation<AnalyticsStatusAggregation>(pipeline);

    const normalized = normalizeStatusDistribution(results);

    return {
      metadata: context.metadata,

      basis: "arrival_cohort_current_status",

      totalTickets: normalized.totalTickets,

      distribution: normalized.distribution,
    };
  });

// --------------------------------------------------
// Shared resource performance implementation
// --------------------------------------------------

const getResourcePerformance = async (
  userId: string,

  query: AnalyticsComparisonQuery,

  groupBy: AnalyticsGroupBy,
): Promise<AnalyticsPerformanceResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    const {
      access,

      dateRange,

      metadata,
    } = context;

    const maxLimit =
      groupBy === "queue"
        ? ANALYTICS_CONFIG.MAX_QUEUE_COMPARISON_LIMIT
        : ANALYTICS_CONFIG.MAX_SERVICE_COMPARISON_LIMIT;

    if (
      !Number.isSafeInteger(query.limit) ||
      query.limit < 1 ||
      query.limit > maxLimit
    ) {
      throw new AnalyticsUtilityError(
        ANALYTICS_ERROR_CODES.INVALID_LIMIT,

        `The analytics performance limit must be between 1 and ${maxLimit}.`,
      );
    }

    const pipeline = buildAnalyticsPerformancePipeline({
      scope: access.scope,

      window: dateRange.current,

      groupBy,
    });

    // Retrieve authorized resources and their metrics.

    const [resources, aggregation] = await Promise.all([
      groupBy === "queue"
        ? getAnalyticsQueueResources(access)
        : getAnalyticsServiceResources(access),

      executeSingleTicketAggregation<AnalyticsPerformanceAggregation>(pipeline),
    ]);

    const performance = normalizeAnalyticsPerformance(
      aggregation,

      {
        resources,

        sortBy: query.sortBy,

        sortOrder: query.sortOrder,

        limit: query.limit,
      },
    );

    return {
      metadata,

      groupBy,

      sortBy: query.sortBy,

      sortOrder: query.sortOrder,

      limit: query.limit,

      totalItems: performance.totalItems,

      items: performance.items,
    };
  });

// --------------------------------------------------
// Queue performance
// --------------------------------------------------

export const getAnalyticsQueuePerformance = (
  userId: string,

  query: AnalyticsComparisonQuery,
): Promise<AnalyticsPerformanceResponse> =>
  getResourcePerformance(
    userId,

    query,

    "queue",
  );

// --------------------------------------------------
// Service performance
// --------------------------------------------------

export const getAnalyticsServicePerformance = (
  userId: string,

  query: AnalyticsComparisonQuery,
): Promise<AnalyticsPerformanceResponse> =>
  getResourcePerformance(
    userId,

    query,

    "service",
  );

// --------------------------------------------------
// Peak customer arrival hours
// --------------------------------------------------

export const getAnalyticsPeakHours = async (
  userId: string,

  query: AnalyticsQuery,
): Promise<AnalyticsPeakHoursResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    const pipeline = buildAnalyticsPeakHoursPipeline({
      scope: context.access.scope,

      window: context.dateRange.current,

      timezone: context.dateRange.timezone,
    });

    const results =
      await executeTicketAggregation<AnalyticsHourAggregation>(pipeline);

    const peakHours = normalizeAnalyticsPeakHours(results);

    return {
      metadata: context.metadata,

      totalTickets: peakHours.totalTickets,

      peakHour: peakHours.peakHour,

      hours: peakHours.hours,
    };
  });

// --------------------------------------------------
// Lightweight business dashboard
// --------------------------------------------------

export const getAnalyticsDashboard = async (
  userId: string,

  query: AnalyticsQuery,
): Promise<AnalyticsDashboardResponse> =>
  executeAnalyticsOperation(async () => {
    const context = await resolveAnalyticsRequest(
      userId,

      query,
    );

    const overview = await getOverviewData(context);

    return {
      metadata: overview.metadata,

      metrics: overview.metrics,

      comparisons: overview.comparisons,

      liveActivity: overview.liveActivity,

      queues: overview.queues,
    };
  });
