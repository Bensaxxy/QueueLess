import type { PipelineStage, Types } from "mongoose";

import { Ticket } from "../tickets/ticket.model";

import { Queue } from "../queues/queue.model";

import { QueueStatus } from "../../types/enums";

import { ANALYTICS_CONFIG } from "./analytics.constants";

import { isValidAnalyticsCount } from "./analytics.utils";

import type { AnalyticsQueueSummary } from "./analytics.types";

import type { AnalyticsAccessContext } from "./analytics-access.types";

import { getAnalyticsQueueResources } from "./analytics-access.service";

// --------------------------------------------------
// Raw queue summary aggregation
// --------------------------------------------------

interface AnalyticsQueueSummaryAggregation {
  total: number;

  open: number;

  paused: number;

  closed: number;

  archived: number;
}

// --------------------------------------------------
// Execute a ticket aggregation
// --------------------------------------------------

export const executeTicketAggregation = async <T>(
  pipeline: PipelineStage[],
): Promise<T[]> => {
  return Ticket.aggregate<T>(pipeline)
    .option({
      maxTimeMS: ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS,

      allowDiskUse: true,
    })
    .exec();
};

// --------------------------------------------------
// Execute a single-result ticket aggregation
// --------------------------------------------------

export const executeSingleTicketAggregation = async <T>(
  pipeline: PipelineStage[],
): Promise<T | undefined> => {
  const results = await executeTicketAggregation<T>(pipeline);

  return results[0];
};

// --------------------------------------------------
// Empty queue summary
// --------------------------------------------------

export const createEmptyQueueSummary = (): AnalyticsQueueSummary => ({
  total: 0,

  open: 0,

  paused: 0,

  closed: 0,

  archived: 0,
});

// --------------------------------------------------
// Build queue summary aggregation
// --------------------------------------------------

export const buildAnalyticsQueueSummaryPipeline = (
  businessId: Types.ObjectId,

  queueIds?: Types.ObjectId[],
): PipelineStage[] => [
  // Restrict the query to the authorized business.

  {
    $match: {
      businessId,

      ...(queueIds !== undefined
        ? {
            _id: {
              $in: queueIds,
            },
          }
        : {}),
    },
  },

  // Calculate current queue statistics.

  {
    $group: {
      _id: null,

      total: {
        $sum: 1,
      },

      open: {
        $sum: {
          $cond: [
            {
              $and: [
                {
                  $eq: ["$isActive", true],
                },

                {
                  $eq: ["$status", QueueStatus.OPEN],
                },
              ],
            },

            1,

            0,
          ],
        },
      },

      paused: {
        $sum: {
          $cond: [
            {
              $and: [
                {
                  $eq: ["$isActive", true],
                },

                {
                  $eq: ["$status", QueueStatus.PAUSED],
                },
              ],
            },

            1,

            0,
          ],
        },
      },

      closed: {
        $sum: {
          $cond: [
            {
              $and: [
                {
                  $eq: ["$isActive", true],
                },

                {
                  $eq: ["$status", QueueStatus.CLOSED],
                },
              ],
            },

            1,

            0,
          ],
        },
      },

      archived: {
        $sum: {
          $cond: [
            {
              $eq: ["$isActive", false],
            },

            1,

            0,
          ],
        },
      },
    },
  },

  {
    $project: {
      _id: 0,

      total: 1,

      open: 1,

      paused: 1,

      closed: 1,

      archived: 1,
    },
  },
];

// --------------------------------------------------
// Normalize queue summary
// --------------------------------------------------

export const normalizeAnalyticsQueueSummary = (
  result: AnalyticsQueueSummaryAggregation | undefined,
): AnalyticsQueueSummary => {
  if (!result) {
    return createEmptyQueueSummary();
  }

  const values = [
    result.total,

    result.open,

    result.paused,

    result.closed,

    result.archived,
  ];

  if (!values.every(isValidAnalyticsCount)) {
    throw new Error("Invalid analytics queue summary.");
  }

  const classifiedTotal =
    result.open + result.paused + result.closed + result.archived;

  if (classifiedTotal !== result.total) {
    throw new Error("Inconsistent analytics queue summary.");
  }

  return {
    total: result.total,

    open: result.open,

    paused: result.paused,

    closed: result.closed,

    archived: result.archived,
  };
};

// --------------------------------------------------
// Retrieve current queue summary
// --------------------------------------------------

export const getAnalyticsQueueSummary = async (
  context: AnalyticsAccessContext,
): Promise<AnalyticsQueueSummary> => {
  let queueIds: Types.ObjectId[] | undefined;

  // A specific queue has already been authorized.

  if (context.queue) {
    queueIds = [context.queue._id];
  } else if (context.service) {
    // Include queues currently or historically
    // associated with the selected service.

    const resources = await getAnalyticsQueueResources(context);

    const { Types } = await import("mongoose");

    queueIds = resources.map((resource) => new Types.ObjectId(resource.id));
  }

  const pipeline = buildAnalyticsQueueSummaryPipeline(
    context.business._id,

    queueIds,
  );

  const results = await Queue.aggregate<AnalyticsQueueSummaryAggregation>(
    pipeline,
  )
    .option({
      maxTimeMS: ANALYTICS_CONFIG.MAX_AGGREGATION_TIME_MS,
    })
    .exec();

  return normalizeAnalyticsQueueSummary(results[0]);
};
