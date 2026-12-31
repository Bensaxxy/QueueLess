import { Types, type PipelineStage } from "mongoose";

import { Ticket } from "../tickets/ticket.model";

import { Queue } from "../queues/queue.model";

import { Service } from "../services/service.model";

import { CUSTOMER_LIST_CONFIG } from "./customers.constants";
import { ApiError } from "../../utils/api-error";

import type {
  CustomerListQuery,
  CustomerListResponse,
  CustomerRecord,
  CustomerSummary,
} from "./customers.types";

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const EMPTY_SUMMARY: CustomerSummary = {
  totalTickets: 0,
  waiting: 0,
  called: 0,
  inService: 0,
  completed: 0,
  skipped: 0,
  cancelled: 0,
};

interface CustomerAggregationResult {
  customers: CustomerRecord[];

  total: {
    count: number;
  }[];

  summary: CustomerSummary[];
}

export const getBusinessCustomers = async (
  businessId: string,

  query: CustomerListQuery,
  access?: { role: string; queueIds: string[]; serviceIds: string[] },
): Promise<CustomerListResponse> => {
  const businessObjectId = new Types.ObjectId(businessId);

  const filter: Record<string, unknown> = {};

  if (query.queueId) {
    if (access && access.role !== "OWNER" && !access.queueIds.includes(query.queueId)) {
      throw new ApiError(403, "This queue is not assigned to your membership.", [], "RESOURCE_ASSIGNMENT_REQUIRED");
    }
    filter.queueId = new Types.ObjectId(query.queueId);
  } else if (access && access.role !== "OWNER") {
    filter.queueId = { $in: access.queueIds.map((id) => new Types.ObjectId(id)) };
  }

  if (query.serviceId) {
    if (access && access.role !== "OWNER" && !access.serviceIds.includes(query.serviceId)) {
      throw new ApiError(403, "This service is not assigned to your membership.", [], "RESOURCE_ASSIGNMENT_REQUIRED");
    }
    filter.serviceId = new Types.ObjectId(query.serviceId);
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    const searchPattern = escapeRegex(query.search);

    filter.$or = [
      {
        customerName: {
          $regex: searchPattern,
          $options: "i",
        },
      },
      {
        ticketNumber: {
          $regex: searchPattern,
          $options: "i",
        },
      },
    ];
  }

  const direction: 1 | -1 = query.sortOrder === "asc" ? 1 : -1;

  const sort: Record<string, 1 | -1> = {
    [query.sortBy]: direction,

    _id: direction,
  };

  const skip = (query.page - 1) * query.limit;

  const pipeline: PipelineStage[] = [
    {
      $match: {
        businessId: businessObjectId,
      },
    },

    {
      $facet: {
        customers: [
          {
            $match: filter,
          },

          {
            $sort: sort,
          },

          {
            $skip: skip,
          },

          {
            $limit: query.limit,
          },

          {
            $lookup: {
              from: Queue.collection.name,

              let: {
                resourceId: "$queueId",
                ownerId: "$businessId",
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: ["$_id", "$$resourceId"],
                        },
                        {
                          $eq: ["$businessId", "$$ownerId"],
                        },
                      ],
                    },
                  },
                },

                {
                  $project: {
                    _id: 0,

                    id: {
                      $toString: "$_id",
                    },

                    name: 1,
                  },
                },
              ],

              as: "queueResource",
            },
          },

          {
            $lookup: {
              from: Service.collection.name,

              let: {
                resourceId: "$serviceId",
                ownerId: "$businessId",
              },

              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        {
                          $eq: ["$_id", "$$resourceId"],
                        },
                        {
                          $eq: ["$businessId", "$$ownerId"],
                        },
                      ],
                    },
                  },
                },

                {
                  $project: {
                    _id: 0,

                    id: {
                      $toString: "$_id",
                    },

                    name: 1,
                  },
                },
              ],

              as: "serviceResource",
            },
          },

          {
            $project: {
              _id: 0,

              id: {
                $toString: "$_id",
              },

              customerName: {
                $ifNull: ["$customerName", null],
              },

              ticketNumber: {
                $toString: "$ticketNumber",
              },

              status: 1,

              queue: {
                $ifNull: [
                  {
                    $arrayElemAt: ["$queueResource", 0],
                  },
                  null,
                ],
              },

              service: {
                $ifNull: [
                  {
                    $arrayElemAt: ["$serviceResource", 0],
                  },
                  null,
                ],
              },

              joinedAt: 1,

              calledAt: {
                $ifNull: ["$calledAt", null],
              },

              startedAt: {
                $ifNull: ["$startedAt", null],
              },

              completedAt: {
                $ifNull: ["$completedAt", null],
              },

              cancelledAt: {
                $ifNull: ["$cancelledAt", null],
              },

              updatedAt: 1,
            },
          },
        ],

        total: [
          {
            $match: filter,
          },

          {
            $count: "count",
          },
        ],

        summary: [
          {
            $group: {
              _id: null,

              totalTickets: {
                $sum: 1,
              },

              waiting: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "WAITING"],
                    },
                    1,
                    0,
                  ],
                },
              },

              called: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "CALLED"],
                    },
                    1,
                    0,
                  ],
                },
              },

              inService: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "IN_SERVICE"],
                    },
                    1,
                    0,
                  ],
                },
              },

              completed: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "COMPLETED"],
                    },
                    1,
                    0,
                  ],
                },
              },

              skipped: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "SKIPPED"],
                    },
                    1,
                    0,
                  ],
                },
              },

              cancelled: {
                $sum: {
                  $cond: [
                    {
                      $eq: ["$status", "CANCELLED"],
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
            },
          },
        ],
      },
    },
  ];

  const [result] = await Ticket.aggregate<CustomerAggregationResult>(
    pipeline,
  ).option({
    maxTimeMS: CUSTOMER_LIST_CONFIG.QUERY_TIMEOUT_MS,
  });

  const totalItems = result?.total[0]?.count ?? 0;

  const totalPages = Math.ceil(totalItems / query.limit);

  return {
    customers: result?.customers ?? [],

    summary: result?.summary[0] ?? EMPTY_SUMMARY,

    pagination: {
      page: query.page,

      limit: query.limit,

      totalItems,

      totalPages,

      hasNextPage: query.page < totalPages,

      hasPreviousPage: query.page > 1,
    },
  };
};
