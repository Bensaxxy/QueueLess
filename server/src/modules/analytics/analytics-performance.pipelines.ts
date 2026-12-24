import type { PipelineStage } from "mongoose";

import { TicketStatus } from "../../types/enums";

import {
  ANALYTICS_EVENT_FIELDS,
  ANALYTICS_DURATION_DEFINITIONS,
} from "./analytics.constants";

import {
  createAnalyticsScopeMatch,
  createAnalyticsEventMatch,
} from "./analytics.pipelines";

import { createAnalyticsDateFilter } from "./analytics.utils";

import type {
  AnalyticsDateWindow,
  AnalyticsDurationDefinition,
  AnalyticsEventField,
  AnalyticsGroupBy,
} from "./analytics.types";

import type {
  AnalyticsPerformanceAggregationOptions,
  AnalyticsPerformanceGroupField,
} from "./analytics-performance.types";

// --------------------------------------------------
// Resolve the resource grouping field
// --------------------------------------------------

export const resolvePerformanceGroupField = (
  groupBy: AnalyticsGroupBy,
): AnalyticsPerformanceGroupField => {
  switch (groupBy) {
    case "queue":
      return "queueId";

    case "service":
      return "serviceId";

    default:
      throw new Error("Unsupported analytics grouping dimension.");
  }
};

// --------------------------------------------------
// Historical event candidate filter
// --------------------------------------------------

const createPerformanceCandidateMatch = (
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
// Grouped event count facet
// --------------------------------------------------

export const createGroupedEventCountFacet = (
  field: AnalyticsEventField,

  groupField: AnalyticsPerformanceGroupField,

  window: AnalyticsDateWindow,

  requiredStatus?: TicketStatus,
): PipelineStage.FacetPipelineStage[] => [
  createAnalyticsEventMatch(
    field,

    window,

    requiredStatus,
  ),

  {
    $group: {
      _id: `$${groupField}`,

      count: {
        $sum: 1,
      },
    },
  },
];

// --------------------------------------------------
// Grouped duration facet
// --------------------------------------------------

export const createGroupedDurationFacet = (
  definition: AnalyticsDurationDefinition,

  groupField: AnalyticsPerformanceGroupField,

  window: AnalyticsDateWindow,
): PipelineStage.FacetPipelineStage[] => {
  const startField = `$${definition.startField}`;

  const endField = `$${definition.endField}`;

  return [
    // Restrict records to the relevant event window.

    createAnalyticsEventMatch(
      definition.eventField,

      window,

      definition.requiredStatus,
    ),

    // Require valid timestamps in chronological order.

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

    // Retain the grouping identifier and duration.

    {
      $project: {
        _id: 0,

        resourceId: `$${groupField}`,

        durationMs: {
          $subtract: [endField, startField],
        },
      },
    },

    // Aggregate durations independently per resource.

    {
      $group: {
        _id: "$resourceId",

        totalDurationMs: {
          $sum: "$durationMs",
        },

        sampleCount: {
          $sum: 1,
        },
      },
    },
  ];
};

// --------------------------------------------------
// Combined resource performance pipeline
// --------------------------------------------------

export const buildAnalyticsPerformancePipeline = (
  options: AnalyticsPerformanceAggregationOptions,
): PipelineStage[] => {
  const { scope, window, groupBy } = options;

  const groupField = resolvePerformanceGroupField(groupBy);

  return [
    // ----------------------------------------------
    // Restrict aggregation to the authorized scope.
    // ----------------------------------------------

    createAnalyticsScopeMatch(scope),

    // ----------------------------------------------
    // Exclude unrelated historical records.
    // ----------------------------------------------

    createPerformanceCandidateMatch(window),

    // ----------------------------------------------
    // Require a valid resource identifier.
    // ----------------------------------------------

    {
      $match: {
        $expr: {
          $eq: [
            {
              $type: `$${groupField}`,
            },

            "objectId",
          ],
        },
      },
    },

    // ----------------------------------------------
    // Retain analytics-related fields only.
    // ----------------------------------------------

    {
      $project: {
        _id: 0,

        queueId: 1,

        serviceId: 1,

        status: 1,

        joinedAt: 1,

        queuedAt: 1,

        startedAt: 1,

        completedAt: 1,

        cancelledAt: 1,
      },
    },

    // ----------------------------------------------
    // Calculate grouped historical metrics.
    // ----------------------------------------------

    {
      $facet: {
        totalTickets: createGroupedEventCountFacet(
          ANALYTICS_EVENT_FIELDS.ARRIVAL,

          groupField,

          window,
        ),

        startedTickets: createGroupedEventCountFacet(
          ANALYTICS_EVENT_FIELDS.SERVICE_START,

          groupField,

          window,
        ),

        completedTickets: createGroupedEventCountFacet(
          ANALYTICS_EVENT_FIELDS.COMPLETION,

          groupField,

          window,

          TicketStatus.COMPLETED,
        ),

        cancelledTickets: createGroupedEventCountFacet(
          ANALYTICS_EVENT_FIELDS.CANCELLATION,

          groupField,

          window,

          TicketStatus.CANCELLED,
        ),

        waitingDuration: createGroupedDurationFacet(
          ANALYTICS_DURATION_DEFINITIONS.WAITING,

          groupField,

          window,
        ),

        serviceDuration: createGroupedDurationFacet(
          ANALYTICS_DURATION_DEFINITIONS.SERVICE,

          groupField,

          window,
        ),

        turnaroundDuration: createGroupedDurationFacet(
          ANALYTICS_DURATION_DEFINITIONS.TURNAROUND,

          groupField,

          window,
        ),
      },
    },
  ];
};
