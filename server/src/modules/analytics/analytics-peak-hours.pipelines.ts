import type { PipelineStage } from "mongoose";

import { ANALYTICS_EVENT_FIELDS } from "./analytics.constants";

import {
  createAnalyticsScopeMatch,
  createAnalyticsEventMatch,
} from "./analytics.pipelines";

import type {
  AnalyticsAggregationScope,
  AnalyticsDateWindow,
} from "./analytics.types";

// --------------------------------------------------
// Peak hours aggregation options
// --------------------------------------------------

export interface AnalyticsPeakHoursAggregationOptions {
  scope: AnalyticsAggregationScope;

  window: AnalyticsDateWindow;

  timezone: string;
}

// --------------------------------------------------
// Customer arrival hours pipeline
// --------------------------------------------------

export const buildAnalyticsPeakHoursPipeline = (
  options: AnalyticsPeakHoursAggregationOptions,
): PipelineStage[] => {
  const {
    scope,

    window,

    timezone,
  } = options;

  return [
    // ----------------------------------------------
    // Restrict aggregation to authorized resources.
    // ----------------------------------------------

    createAnalyticsScopeMatch(scope),

    // ----------------------------------------------
    // Include arrivals within the selected period.
    // ----------------------------------------------

    createAnalyticsEventMatch(
      ANALYTICS_EVENT_FIELDS.ARRIVAL,

      window,
    ),

    // ----------------------------------------------
    // Extract the local arrival hour.
    // ----------------------------------------------

    {
      $project: {
        _id: 0,

        arrivalHour: {
          $hour: {
            date: "$joinedAt",

            timezone,
          },
        },
      },
    },

    // ----------------------------------------------
    // Count arrivals per hour of the day.
    // ----------------------------------------------

    {
      $group: {
        _id: "$arrivalHour",

        count: {
          $sum: 1,
        },
      },
    },

    // ----------------------------------------------
    // Return hours in chronological order.
    // ----------------------------------------------

    {
      $sort: {
        _id: 1,
      },
    },
  ];
};
