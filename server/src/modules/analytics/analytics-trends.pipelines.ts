import type { PipelineStage } from "mongoose";

import { TicketStatus } from "../../types/enums";

import {
  ANALYTICS_EVENT_FIELDS,
  ANALYTICS_DURATION_DEFINITIONS,
} from "./analytics.constants";

import {
  createAnalyticsScopeMatch,
  createAnalyticsEventMatch,
  createValidDurationStages,
} from "./analytics.pipelines";

import { createAnalyticsDateFilter } from "./analytics.utils";

import type {
  AnalyticsDateWindow,
  AnalyticsDurationDefinition,
  AnalyticsEventField,
} from "./analytics.types";

import type {
  AnalyticsTrendAggregationOptions,
  AnalyticsTrendBucketOptions,
} from "./analytics-trends.types";

// --------------------------------------------------
// MongoDB reporting bucket expression
// --------------------------------------------------

export const createAnalyticsDateTruncExpression = (
  dateExpression: string,

  options: AnalyticsTrendBucketOptions,
) => ({
  $dateTrunc: {
    date: dateExpression,

    unit: options.interval,

    binSize: 1,

    timezone: options.timezone,

    ...(options.interval === "week"
      ? {
          startOfWeek: "monday" as const,
        }
      : {}),
  },
});

// --------------------------------------------------
// Historical event candidate filter
// --------------------------------------------------

const createTrendCandidateMatch = (
  window: AnalyticsDateWindow,
): PipelineStage.Match => {
  const dateFilter = createAnalyticsDateFilter(window);

  return {
    $match: {
      $or: [
        {
          joinedAt: dateFilter,
        },

        {
          startedAt: dateFilter,
        },

        {
          completedAt: dateFilter,
        },

        {
          cancelledAt: dateFilter,
        },
      ],
    },
  };
};

// --------------------------------------------------
// Event trend facet
// --------------------------------------------------

export const createEventTrendFacet = (
  field: AnalyticsEventField,

  window: AnalyticsDateWindow,

  options: AnalyticsTrendBucketOptions,

  requiredStatus?: TicketStatus,
): PipelineStage.FacetPipelineStage[] => [
  // Restrict the event to the reporting window.

  createAnalyticsEventMatch(field, window, requiredStatus),

  // Group events into reporting intervals.

  {
    $group: {
      _id: createAnalyticsDateTruncExpression(`$${field}`, options),

      count: {
        $sum: 1,
      },
    },
  },

  // Return chronological results.

  {
    $sort: {
      _id: 1,
    },
  },
];

// --------------------------------------------------
// Duration trend facet
// --------------------------------------------------

export const createDurationTrendFacet = (
  definition: AnalyticsDurationDefinition,

  window: AnalyticsDateWindow,

  options: AnalyticsTrendBucketOptions,
): PipelineStage.FacetPipelineStage[] => [
  // Reuse existing timestamp validation and
  // duration calculation rules.

  ...createValidDurationStages(definition, window),

  // Group valid durations by their lifecycle event.

  {
    $group: {
      _id: createAnalyticsDateTruncExpression("$eventAt", options),

      totalDurationMs: {
        $sum: "$durationMs",
      },

      sampleCount: {
        $sum: 1,
      },
    },
  },

  {
    $sort: {
      _id: 1,
    },
  },
];

// --------------------------------------------------
// Standalone event trend pipeline
// --------------------------------------------------

export const buildAnalyticsEventTrendPipeline = (
  options: AnalyticsTrendAggregationOptions,

  field: AnalyticsEventField,

  requiredStatus?: TicketStatus,
): PipelineStage[] => [
  createAnalyticsScopeMatch(options.scope),

  ...createEventTrendFacet(
    field,

    options.window,

    {
      timezone: options.timezone,

      interval: options.interval,
    },

    requiredStatus,
  ),
];

// --------------------------------------------------
// Standalone duration trend pipeline
// --------------------------------------------------

export const buildAnalyticsDurationTrendPipeline = (
  options: AnalyticsTrendAggregationOptions,

  definition: AnalyticsDurationDefinition,
): PipelineStage[] => [
  createAnalyticsScopeMatch(options.scope),

  ...createDurationTrendFacet(
    definition,

    options.window,

    {
      timezone: options.timezone,

      interval: options.interval,
    },
  ),
];

// --------------------------------------------------
// Combined analytics trends pipeline
// --------------------------------------------------

export const buildAnalyticsTrendsPipeline = (
  options: AnalyticsTrendAggregationOptions,
): PipelineStage[] => {
  const { scope, window, timezone, interval } = options;

  const bucketOptions: AnalyticsTrendBucketOptions = {
    timezone,

    interval,
  };

  return [
    // ----------------------------------------------
    // Business and resource isolation
    // ----------------------------------------------

    createAnalyticsScopeMatch(scope),

    // ----------------------------------------------
    // Exclude unrelated historical records
    // ----------------------------------------------

    createTrendCandidateMatch(window),

    // ----------------------------------------------
    // Retain analytics-related fields only
    // ----------------------------------------------

    {
      $project: {
        _id: 0,

        status: 1,

        joinedAt: 1,

        queuedAt: 1,

        startedAt: 1,

        completedAt: 1,

        cancelledAt: 1,
      },
    },

    // ----------------------------------------------
    // Aggregate all historical trend metrics
    // ----------------------------------------------

    {
      $facet: {
        totalTickets: createEventTrendFacet(
          ANALYTICS_EVENT_FIELDS.ARRIVAL,

          window,

          bucketOptions,
        ),

        startedTickets: createEventTrendFacet(
          ANALYTICS_EVENT_FIELDS.SERVICE_START,

          window,

          bucketOptions,
        ),

        completedTickets: createEventTrendFacet(
          ANALYTICS_EVENT_FIELDS.COMPLETION,

          window,

          bucketOptions,

          TicketStatus.COMPLETED,
        ),

        cancelledTickets: createEventTrendFacet(
          ANALYTICS_EVENT_FIELDS.CANCELLATION,

          window,

          bucketOptions,

          TicketStatus.CANCELLED,
        ),

        waitingDuration: createDurationTrendFacet(
          ANALYTICS_DURATION_DEFINITIONS.WAITING,

          window,

          bucketOptions,
        ),

        serviceDuration: createDurationTrendFacet(
          ANALYTICS_DURATION_DEFINITIONS.SERVICE,

          window,

          bucketOptions,
        ),

        turnaroundDuration: createDurationTrendFacet(
          ANALYTICS_DURATION_DEFINITIONS.TURNAROUND,

          window,

          bucketOptions,
        ),
      },
    },
  ];
};
