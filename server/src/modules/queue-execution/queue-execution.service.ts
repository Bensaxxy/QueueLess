
import mongoose, {
  type ClientSession,
} from "mongoose";

import {
  Business,
} from "../businesses/business.model";

import {
  Queue,
} from "../queues/queue.model";

import {
  Ticket,
} from "../tickets/ticket.model";

import {
  QueueStatus,
  TicketStatus,
} from "../../types/enums";

import {
  ApiError,
} from "../../utils/api-error";

import {
  ACTIVE_TICKET_STATUSES,
  HISTORY_TICKET_STATUSES,
  QUEUE_EXECUTION_CONFIG,
  QUEUE_EXECUTION_ERROR_CODES,
  SERVING_TICKET_STATUSES,
} from "./queue-execution.constants";

import {
  canProcessQueue,
  escapeRegex,
  serializeBusinessTicket,
  type ExecutionActionContext,
} from "./queue-execution.utils";

import type {
  BusinessTicketResponse,
  ExecutionTicketListParams,
  ExecutionTicketListResponse,
  QueueExecutionOverview,
  QueueTicketStatistics,
} from "./queue-execution.types";

export const TICKET_RESPONSE_FIELDS = [
  "_id",
  "businessId",
  "queueId",
  "serviceId",
  "ticketNumber",
  "ticketCode",
  "customerName",
  "customerEmail",
  "customerPhone",
  "serviceName",
  "estimatedServiceDuration",
  "status",
  "joinedAt",
  "queuedAt",
  "calledAt",
  "startedAt",
  "completedAt",
  "skippedAt",
  "cancelledAt",
  "createdAt",
  "updatedAt",
].join(" ");

export const FIFO_SORT = {
  queuedAt: 1,
  ticketNumber: 1,
  _id: 1,
} as const;

interface TicketStatusCount {
  _id: TicketStatus;

  count: number;
}

const withReadSnapshot = async <T>(
  callback: (
    session: ClientSession
  ) => Promise<T>
): Promise<T> => {
  const session =
    await mongoose.startSession();

  try {
    const result =
      await session.withTransaction(
        () => callback(session),
        {
          readConcern: {
            level: "snapshot",
          },

          readPreference: "primary",

          writeConcern: {
            w: "majority",
          },
        }
      );

    return result;
  } finally {
    await session.endSession();
  }
};

export const getOwnedExecutionQueue = async (
  userId: string,
  queueId: string,
  session: ClientSession
) => {
  const business =
    await Business.findOne({
      ownerId: userId,

      isActive: true,
    })
      .select("_id")
      .session(session)
      .lean();

  if (!business) {
    throw new ApiError(
      404,
      "Business not found.",
      [],
      QUEUE_EXECUTION_ERROR_CODES
        .BUSINESS_NOT_FOUND
    );
  }

  const queue =
    await Queue.findOne({
      _id: queueId,

      businessId: business._id,
    })
      .session(session)
      .lean();

  if (!queue) {
    throw new ApiError(
      404,
      "Queue not found.",
      [],
      QUEUE_EXECUTION_ERROR_CODES
        .QUEUE_NOT_FOUND
    );
  }

  return {
    businessId: business._id,

    queue,
  };
};

const getTicketStatistics = async (
  businessId: mongoose.Types.ObjectId,
  queueId: mongoose.Types.ObjectId,
  session: ClientSession
): Promise<QueueTicketStatistics> => {
  const results =
    await Ticket.aggregate<TicketStatusCount>([
      {
        $match: {
          businessId,

          queueId,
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
    ]).session(session);

  const counts = new Map<
    TicketStatus,
    number
  >();

  for (const result of results) {
    counts.set(
      result._id,
      result.count
    );
  }

  const waiting =
    counts.get(TicketStatus.WAITING) ?? 0;

  const called =
    counts.get(TicketStatus.CALLED) ?? 0;

  const inService =
    counts.get(TicketStatus.IN_SERVICE) ?? 0;

  const completed =
    counts.get(TicketStatus.COMPLETED) ?? 0;

  const skipped =
    counts.get(TicketStatus.SKIPPED) ?? 0;

  const cancelled =
    counts.get(TicketStatus.CANCELLED) ?? 0;

  return {
    total: results.reduce(
      (sum, item) => sum + item.count,
      0
    ),

    waiting,

    called,

    inService,

    completed,

    skipped,

    cancelled,

    active:
      waiting +
      called +
      inService,
  };
};

export const getExecutionState = async (
  businessId: mongoose.Types.ObjectId,

  queue: {
    _id: mongoose.Types.ObjectId;

    status: QueueStatus;

    isActive: boolean;

    maxCapacity: number | null;

    activeTicketCount: number;
  },

  session: ClientSession
) => {
  const statistics =
    await getTicketStatistics(
      businessId,
      queue._id,
      session
    );

  const currentCustomers =
    await Ticket.find({
      businessId,

      queueId: queue._id,

      status: {
        $in: SERVING_TICKET_STATUSES,
      },
    })
      .select(TICKET_RESPONSE_FIELDS)
      .sort(FIFO_SORT)
      .limit(2)
      .session(session)
      .lean();

  const nextCustomer =
    await Ticket.findOne({
      businessId,

      queueId: queue._id,

      status: TicketStatus.WAITING,
    })
      .select(TICKET_RESPONSE_FIELDS)
      .sort(FIFO_SORT)
      .session(session)
      .lean();

  const hasActiveCustomer =
    currentCustomers.length > 0;

  const hasConsistentState =
    statistics.active ===
      queue.activeTicketCount &&

    statistics.called +
      statistics.inService <= 1 &&

    currentCustomers.length <= 1 &&

    (
      queue.status !== QueueStatus.CLOSED ||
      statistics.active === 0
    ) &&

    (
      queue.isActive ||
      (
        queue.status === QueueStatus.CLOSED &&
        statistics.active === 0
      )
    ) &&

    (
      queue.maxCapacity === null ||
      statistics.active <= queue.maxCapacity
    );

  const hasAvailableCapacity =
    queue.maxCapacity === null ||
    queue.activeTicketCount <
      queue.maxCapacity;

  const context: ExecutionActionContext = {
    queueStatus:
      queue.status,

    isQueueActive:
      queue.isActive,

    hasActiveCustomer,

    nextTicketId:
      nextCustomer?._id.toString() ?? null,

    hasAvailableCapacity,

    hasConsistentState,
  };

  return {
    statistics,

    currentCustomer:
      currentCustomers.length === 1
        ? currentCustomers[0]
        : null,

    nextCustomer,

    context,
  };
};

export const getQueueExecutionOverview = async (
  userId: string,
  queueId: string
): Promise<QueueExecutionOverview> => {
  return withReadSnapshot(
    async (session) => {
      const {
        businessId,
        queue,
      } = await getOwnedExecutionQueue(
        userId,
        queueId,
        session
      );

      const {
        statistics,
        currentCustomer,
        nextCustomer,
        context,
      } = await getExecutionState(
        businessId,
        queue,
        session
      );

      const waitingCustomers =
        await Ticket.find({
          businessId,

          queueId: queue._id,

          status: TicketStatus.WAITING,
        })
          .select(TICKET_RESPONSE_FIELDS)
          .sort(FIFO_SORT)
          .limit(
            QUEUE_EXECUTION_CONFIG
              .WAITING_PREVIEW_LIMIT
          )
          .session(session)
          .lean();

      const canProcess =
        canProcessQueue(
          queue.status,
          queue.isActive
        ) &&
        context.hasConsistentState;

      const availableCapacity =
        queue.maxCapacity === null
          ? null
          : Math.max(
              0,
              queue.maxCapacity -
                queue.activeTicketCount
            );

      return {
        queue: {
          id:
            queue._id.toString(),

          businessId:
            businessId.toString(),

          name:
            queue.name,

          slug:
            queue.slug,

          status:
            queue.status,

          ticketPrefix:
            queue.ticketPrefix,

          isActive:
            queue.isActive,

          maxCapacity:
            queue.maxCapacity,

          activeTicketCount:
            queue.activeTicketCount,

          availableCapacity,

          isFull:
            availableCapacity !== null &&
            availableCapacity === 0,
        },

        statistics,

        currentCustomer:
          currentCustomer
            ? serializeBusinessTicket(
                currentCustomer,
                context
              )
            : null,

        nextCustomer:
          nextCustomer
            ? serializeBusinessTicket(
                nextCustomer,
                context
              )
            : null,

        waitingCustomers:
          waitingCustomers.map(
            (ticket) =>
              serializeBusinessTicket(
                ticket,
                context
              )
          ),

        permissions: {
          canCallNext:
            canProcess &&
            !context.hasActiveCustomer &&
            Boolean(nextCustomer),

          canProcessTickets:
            canProcess,

          hasActiveCustomer:
            context.hasActiveCustomer,

          hasWaitingCustomers:
            statistics.waiting > 0,

          hasConsistentState:
            context.hasConsistentState,
        },

        generatedAt:
          new Date().toISOString(),
      };
    }
  );
};

const getTicketStatusFilter = (
  status: ExecutionTicketListParams["status"]
) => {
  if (status === "all") {
    return {};
  }

  if (status === "active") {
    return {
      status: {
        $in: ACTIVE_TICKET_STATUSES,
      },
    };
  }

  if (status === "history") {
    return {
      status: {
        $in: HISTORY_TICKET_STATUSES,
      },
    };
  }

  return {
    status,
  };
};

const getTicketSort = (
  sortBy: ExecutionTicketListParams["sortBy"],

  sortOrder: ExecutionTicketListParams["sortOrder"]
): Record<string, 1 | -1> => {
  const direction =
    sortOrder === "asc" ? 1 : -1;

  switch (sortBy) {
    case "queueOrder":
      return {
        queuedAt: direction,

        ticketNumber: direction,

        _id: direction,
      };

    case "joinedAt":
      return {
        joinedAt: direction,

        _id: direction,
      };

    case "updatedAt":
      return {
        updatedAt: direction,

        _id: direction,
      };

    case "ticketNumber":
      return {
        ticketNumber: direction,

        _id: direction,
      };
  }
};

export const getQueueTickets = async (
  userId: string,

  queueId: string,

  params: ExecutionTicketListParams
): Promise<ExecutionTicketListResponse> => {
  return withReadSnapshot(
    async (session) => {
      const {
        businessId,
        queue,
      } = await getOwnedExecutionQueue(
        userId,
        queueId,
        session
      );

      const { context } =
        await getExecutionState(
          businessId,
          queue,
          session
        );

      const searchFilter =
        params.search
          ? {
              $or: [
                {
                  customerName: {
                    $regex: escapeRegex(
                      params.search
                    ),

                    $options: "i",
                  },
                },

                {
                  ticketCode: {
                    $regex: escapeRegex(
                      params.search
                    ),

                    $options: "i",
                  },
                },
              ],
            }
          : {};

      const filter = {
        businessId,

        queueId: queue._id,

        ...getTicketStatusFilter(
          params.status
        ),

        ...searchFilter,
      };

      const totalItems =
        await Ticket.countDocuments(
          filter
        ).session(session);

      const skip =
        (params.page - 1) *
        params.limit;

      const tickets =
        await Ticket.find(filter)
          .select(TICKET_RESPONSE_FIELDS)
          .sort(
            getTicketSort(
              params.sortBy,
              params.sortOrder
            )
          )
          .skip(skip)
          .limit(params.limit)
          .session(session)
          .lean();

      const totalPages =
        Math.ceil(
          totalItems / params.limit
        );

      return {
        tickets:
          tickets.map((ticket) =>
            serializeBusinessTicket(
              ticket,
              context
            )
          ),

        pagination: {
          page:
            params.page,

          limit:
            params.limit,

          totalItems,

          totalPages,

          hasNextPage:
            params.page < totalPages,

          hasPreviousPage:
            params.page > 1 &&
            totalItems > 0,
        },
      };
    }
  );
};

export const getQueueTicketById = async (
  userId: string,

  queueId: string,

  ticketId: string
): Promise<BusinessTicketResponse> => {
  return withReadSnapshot(
    async (session) => {
      const {
        businessId,
        queue,
      } = await getOwnedExecutionQueue(
        userId,
        queueId,
        session
      );

      const ticket =
        await Ticket.findOne({
          _id: ticketId,

          businessId,

          queueId: queue._id,
        })
          .select(TICKET_RESPONSE_FIELDS)
          .session(session)
          .lean();

      if (!ticket) {
        throw new ApiError(
          404,
          "Ticket not found.",
          [],
          QUEUE_EXECUTION_ERROR_CODES
            .TICKET_NOT_FOUND
        );
      }

      const { context } =
        await getExecutionState(
          businessId,
          queue,
          session
        );

      return serializeBusinessTicket(
        ticket,
        context
      );
    }
  );
};
