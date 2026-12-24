import type { PipelineStage } from "mongoose";

import { TicketStatus } from "../../types/enums";

import {
  ANALYTICS_ACTIVE_STATUSES,
  ANALYTICS_DURATION_DEFINITIONS,
  ANALYTICS_EVENT_FIELDS,
} from "./analytics.constants";

import { createAnalyticsDateFilter } from "./analytics.utils";

import type {
  AnalyticsAggregationScope,
  AnalyticsDateWindow,
  AnalyticsDurationDefinition,
  AnalyticsEventField,
} from "./analytics.types";

// --------------------------------------------------
// Business-scoped aggregation filter
// --------------------------------------------------

export const createAnalyticsScopeMatch = (
  scope: AnalyticsAggregationScope,
): PipelineStage.Match => ({
  $match: {
    businessId: scope.businessId,

    ...(scope.queueId
      ? {
          queueId: scope.queueId,
        }
      : {}),

    ...(scope.serviceId
      ? {
          serviceId: scope.serviceId,
        }
      : {}),
  },
});

// --------------------------------------------------
// Analytics event date filter
// --------------------------------------------------

export const createAnalyticsEventMatch = (
  field: AnalyticsEventField,

  window: AnalyticsDateWindow,

  requiredStatus?: TicketStatus,
): PipelineStage.Match => ({
  $match: {
    [field]: {
      $type: "date",

      ...createAnalyticsDateFilter(window),
    },

    ...(requiredStatus
      ? {
          status: requiredStatus,
        }
      : {}),
  },
});

// --------------------------------------------------
// Event count facet
// --------------------------------------------------

const createEventCountFacet = (
  field: AnalyticsEventField,

  window: AnalyticsDateWindow,

  requiredStatus?: TicketStatus,
): PipelineStage.FacetPipelineStage[] => [
  createAnalyticsEventMatch(field, window, requiredStatus),

  {
    $count: "count",
  },
];

// --------------------------------------------------
// Standalone event count pipeline
// --------------------------------------------------

export const buildAnalyticsEventCountPipeline = (
  scope: AnalyticsAggregationScope,

  field: AnalyticsEventField,

  window: AnalyticsDateWindow,

  requiredStatus?: TicketStatus,
): PipelineStage[] => [
  createAnalyticsScopeMatch(scope),

  ...createEventCountFacet(field, window, requiredStatus),
];

// --------------------------------------------------
// Valid duration stages
// --------------------------------------------------

export const createValidDurationStages = (
  definition: AnalyticsDurationDefinition,

  window: AnalyticsDateWindow,
): PipelineStage.FacetPipelineStage[] => {
  const startField = `$${definition.startField}`;

  const endField = `$${definition.endField}`;

  return [
    // ----------------------------------------------
    // Filter by the relevant lifecycle event
    // ----------------------------------------------

    createAnalyticsEventMatch(
      definition.eventField,
      window,
      definition.requiredStatus,
    ),

    // ----------------------------------------------
    // Require valid BSON date values
    // ----------------------------------------------

    {
      $match: {
        $expr: {
          $and: [
            {
              $eq: [
                {
                  $type: startField,
                },
                "date",
              ],
            },

            {
              $eq: [
                {
                  $type: endField,
                },
                "date",
              ],
            },

            {
              $gte: [endField, startField],
            },
          ],
        },
      },
    },

    // ----------------------------------------------
    // Calculate duration in milliseconds
    // ----------------------------------------------

    {
      $project: {
        _id: 0,

        eventAt: `$${definition.eventField}`,

        durationMs: {
          $subtract: [endField, startField],
        },
      },
    },
  ];
};

// --------------------------------------------------
// Duration aggregation facet
// --------------------------------------------------

const createDurationFacet = (
  definition: AnalyticsDurationDefinition,

  window: AnalyticsDateWindow,
): PipelineStage.FacetPipelineStage[] => [
  ...createValidDurationStages(definition, window),

  {
    $group: {
      _id: null,

      totalDurationMs: {
        $sum: "$durationMs",
      },

      sampleCount: {
        $sum: 1,
      },
    },
  },

  {
    $project: {
      _id: 0,

      totalDurationMs: 1,

      sampleCount: 1,
    },
  },
];

// --------------------------------------------------
// Standalone duration aggregation pipeline
// --------------------------------------------------

export const buildAnalyticsDurationPipeline = (
  scope: AnalyticsAggregationScope,

  definition: AnalyticsDurationDefinition,

  window: AnalyticsDateWindow,
): PipelineStage[] => [
  createAnalyticsScopeMatch(scope),

  ...createDurationFacet(definition, window),
];

// --------------------------------------------------
// Historical event candidate filter
// --------------------------------------------------

const createHistoricalCandidateMatch = (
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
// Historical KPI aggregation pipeline
// --------------------------------------------------

export const buildHistoricalMetricsPipeline = (
  scope: AnalyticsAggregationScope,

  window: AnalyticsDateWindow,
): PipelineStage[] => [
  // ----------------------------------------------
  // Restrict the query to the authorized business
  // ----------------------------------------------

  createAnalyticsScopeMatch(scope),

  // ----------------------------------------------
  // Exclude tickets without relevant events
  // ----------------------------------------------

  createHistoricalCandidateMatch(window),

  // ----------------------------------------------
  // Retain only analytics-related fields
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
  // Calculate independent historical metrics
  // ----------------------------------------------

  {
    $facet: {
      totalTickets: createEventCountFacet(
        ANALYTICS_EVENT_FIELDS.ARRIVAL,
        window,
      ),

      startedTickets: createEventCountFacet(
        ANALYTICS_EVENT_FIELDS.SERVICE_START,
        window,
      ),

      completedTickets: createEventCountFacet(
        ANALYTICS_EVENT_FIELDS.COMPLETION,
        window,
        TicketStatus.COMPLETED,
      ),

      cancelledTickets: createEventCountFacet(
        ANALYTICS_EVENT_FIELDS.CANCELLATION,
        window,
        TicketStatus.CANCELLED,
      ),

      waitingDuration: createDurationFacet(
        ANALYTICS_DURATION_DEFINITIONS.WAITING,
        window,
      ),

      serviceDuration: createDurationFacet(
        ANALYTICS_DURATION_DEFINITIONS.SERVICE,
        window,
      ),

      turnaroundDuration: createDurationFacet(
        ANALYTICS_DURATION_DEFINITIONS.TURNAROUND,
        window,
      ),
    },
  },
];

// --------------------------------------------------
// Current customer activity pipeline
// --------------------------------------------------

export const buildLiveActivityPipeline = (
  scope: AnalyticsAggregationScope,
): PipelineStage[] => [
  createAnalyticsScopeMatch(scope),

  {
    $match: {
      status: {
        $in: [...ANALYTICS_ACTIVE_STATUSES, TicketStatus.SKIPPED],
      },
    },
  },

  {
    $group: {
      _id: "$status",

      count: {
        $sum: 1,
      },
    },
  },
];

// --------------------------------------------------
// Historical ticket status distribution pipeline
// --------------------------------------------------

export const buildStatusDistributionPipeline = (
  scope: AnalyticsAggregationScope,

  window: AnalyticsDateWindow,
): PipelineStage[] => [
  createAnalyticsScopeMatch(scope),

  createAnalyticsEventMatch(ANALYTICS_EVENT_FIELDS.ARRIVAL, window),

  {
    $group: {
      _id: "$status",

      count: {
        $sum: 1,
      },
    },
  },
];
