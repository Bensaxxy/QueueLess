import type { ClientSession, Types } from "mongoose";

import { Queue } from "../queues/queue.model";

import { Ticket } from "../tickets/ticket.model";

import { QueueStatus, TicketStatus } from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import { QUEUE_EXECUTION_ERROR_CODES } from "./queue-execution.constants";

import {
  getOwnedExecutionQueue,
  getExecutionState,
  TICKET_RESPONSE_FIELDS,
} from "./queue-execution.service";

import {
  assertValidTicketTransition,
  canProcessQueue,
  occupiesQueueCapacity,
  serializeBusinessTicket,
} from "./queue-execution.utils";

import { withExecutionTransaction } from "./queue-execution.transaction";

import type {
  QueueExecutionAction,
  QueueExecutionActionResponse,
} from "./queue-execution.types";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface ExecutableQueue {
  _id: Types.ObjectId;

  status: QueueStatus;

  isActive: boolean;

  maxCapacity: number | null;

  activeTicketCount: number;

  executionRevision: number;
}

type CapacityReleaseAction =
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET";

type CapacityReleaseStatus =
  | TicketStatus.COMPLETED
  | TicketStatus.SKIPPED
  | TicketStatus.CANCELLED;

type CapacityReleaseTimestamp = "completedAt" | "skippedAt" | "cancelledAt";

interface CapacityReleaseConfig {
  action: CapacityReleaseAction;

  targetStatus: CapacityReleaseStatus;

  timestampField: CapacityReleaseTimestamp;

  requiresCurrentCustomer: boolean;
}

// --------------------------------------------------
// Validate queue availability
// --------------------------------------------------

const assertQueueExecutable = (queue: ExecutableQueue): void => {
  if (!queue.isActive) {
    throw new ApiError(
      409,
      "This queue has been archived.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.QUEUE_ARCHIVED,
    );
  }

  if (!canProcessQueue(queue.status, queue.isActive)) {
    throw new ApiError(
      409,
      "This queue is closed and cannot process customers.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.QUEUE_CLOSED,
    );
  }
};

// --------------------------------------------------
// Acquire queue execution lock
// --------------------------------------------------

export const acquireQueueExecutionLock = async (
  businessId: Types.ObjectId,

  queue: ExecutableQueue,

  session: ClientSession,
) => {
  const updatedQueue = await Queue.findOneAndUpdate(
    {
      _id: queue._id,

      businessId,

      isActive: true,

      status: queue.status,

      executionRevision: queue.executionRevision,
    },

    {
      $inc: {
        executionRevision: 1,
      },
    },

    {
      new: true,

      session,

      runValidators: true,
    },
  ).lean();

  if (!updatedQueue) {
    throw new ApiError(
      409,
      "The queue has changed. Refresh and try again.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
    );
  }

  return updatedQueue;
};

// --------------------------------------------------
// Validate queue consistency
// --------------------------------------------------

const assertConsistentQueue = (hasConsistentState: boolean): void => {
  if (!hasConsistentState) {
    throw new ApiError(
      409,
      "The queue contains inconsistent ticket information. Execution has been temporarily blocked.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.INCONSISTENT_QUEUE_STATE,
    );
  }
};

// --------------------------------------------------
// Find an owned ticket
// --------------------------------------------------

const findExecutionTicket = async (
  businessId: Types.ObjectId,

  queueId: Types.ObjectId,

  ticketId: string | Types.ObjectId,

  session: ClientSession,
) => {
  const ticket = await Ticket.findOne({
    _id: ticketId,

    businessId,

    queueId,
  })
    .select(TICKET_RESPONSE_FIELDS)
    .session(session)
    .lean();

  if (!ticket) {
    throw new ApiError(
      404,
      "Ticket not found.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.TICKET_NOT_FOUND,
    );
  }

  return ticket;
};

// --------------------------------------------------
// Build execution response
// --------------------------------------------------

const buildExecutionActionResponse = async (
  action: QueueExecutionAction,

  businessId: Types.ObjectId,

  queue: ExecutableQueue,

  ticketId: Types.ObjectId,

  alreadyApplied: boolean,

  session: ClientSession,
): Promise<QueueExecutionActionResponse> => {
  const ticket = await findExecutionTicket(
    businessId,

    queue._id,

    ticketId,

    session,
  );

  const { statistics, context } = await getExecutionState(
    businessId,

    queue,

    session,
  );

  assertConsistentQueue(context.hasConsistentState);

  return {
    action,

    ticket: serializeBusinessTicket(
      ticket,

      context,
    ),

    statistics,

    executionRevision: queue.executionRevision,

    alreadyApplied,

    executedAt: new Date().toISOString(),
  };
};

// --------------------------------------------------
// Call next customer
// --------------------------------------------------

export const callNextCustomer = async (
  userId: string,

  queueId: string,
): Promise<QueueExecutionActionResponse> => {
  return withExecutionTransaction(async (session) => {
    const { businessId, queue } = await getOwnedExecutionQueue(
      userId,

      queueId,

      session,
    );

    assertQueueExecutable(queue);

    const lockedQueue = await acquireQueueExecutionLock(
      businessId,

      queue,

      session,
    );

    const { currentCustomer, nextCustomer, context } = await getExecutionState(
      businessId,

      lockedQueue,

      session,
    );

    assertConsistentQueue(context.hasConsistentState);

    if (currentCustomer || context.hasActiveCustomer) {
      throw new ApiError(
        409,
        "A customer has already been called or is currently being served.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.ACTIVE_CUSTOMER_EXISTS,
      );
    }

    if (!nextCustomer) {
      throw new ApiError(
        409,
        "There are no waiting customers in this queue.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.NO_WAITING_CUSTOMERS,
      );
    }

    assertValidTicketTransition(
      nextCustomer.status,

      TicketStatus.CALLED,
    );

    const updatedTicket = await Ticket.findOneAndUpdate(
      {
        _id: nextCustomer._id,

        businessId,

        queueId: lockedQueue._id,

        status: TicketStatus.WAITING,
      },

      {
        $set: {
          status: TicketStatus.CALLED,

          calledAt: new Date(),
        },
      },

      {
        new: true,

        session,

        runValidators: true,
      },
    )
      .select(TICKET_RESPONSE_FIELDS)
      .lean();

    if (!updatedTicket) {
      throw new ApiError(
        409,
        "The next customer's ticket has changed. Refresh and try again.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
      );
    }

    return buildExecutionActionResponse(
      "CALL_NEXT",

      businessId,

      lockedQueue,

      updatedTicket._id,

      false,

      session,
    );
  });
};

// --------------------------------------------------
// Start customer service
// --------------------------------------------------

export const startCustomerService = async (
  userId: string,

  queueId: string,

  ticketId: string,
): Promise<QueueExecutionActionResponse> => {
  return withExecutionTransaction(async (session) => {
    const { businessId, queue } = await getOwnedExecutionQueue(
      userId,

      queueId,

      session,
    );

    assertQueueExecutable(queue);

    const ticket = await findExecutionTicket(
      businessId,

      queue._id,

      ticketId,

      session,
    );

    if (ticket.status === TicketStatus.IN_SERVICE) {
      return buildExecutionActionResponse(
        "START_SERVICE",

        businessId,

        queue,

        ticket._id,

        true,

        session,
      );
    }

    assertValidTicketTransition(
      ticket.status,

      TicketStatus.IN_SERVICE,
    );

    const lockedQueue = await acquireQueueExecutionLock(
      businessId,

      queue,

      session,
    );

    const { currentCustomer, context } = await getExecutionState(
      businessId,

      lockedQueue,

      session,
    );

    assertConsistentQueue(context.hasConsistentState);

    if (!currentCustomer || !currentCustomer._id.equals(ticket._id)) {
      throw new ApiError(
        409,
        "This ticket is not the current called customer.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.INVALID_TICKET_TRANSITION,
      );
    }

    const updatedTicket = await Ticket.findOneAndUpdate(
      {
        _id: ticket._id,

        businessId,

        queueId: lockedQueue._id,

        status: TicketStatus.CALLED,
      },

      {
        $set: {
          status: TicketStatus.IN_SERVICE,

          startedAt: new Date(),
        },
      },

      {
        new: true,

        session,

        runValidators: true,
      },
    )
      .select(TICKET_RESPONSE_FIELDS)
      .lean();

    if (!updatedTicket) {
      throw new ApiError(
        409,
        "The customer's ticket has changed. Refresh and try again.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
      );
    }

    return buildExecutionActionResponse(
      "START_SERVICE",

      businessId,

      lockedQueue,

      updatedTicket._id,

      false,

      session,
    );
  });
};

// --------------------------------------------------
// Release queue capacity
// --------------------------------------------------

const releaseQueueCapacity = async (
  businessId: Types.ObjectId,

  queue: ExecutableQueue,

  session: ClientSession,
) => {
  const updatedQueue = await Queue.findOneAndUpdate(
    {
      _id: queue._id,

      businessId,

      executionRevision: queue.executionRevision,

      activeTicketCount: {
        $gt: 0,
      },
    },

    {
      $inc: {
        activeTicketCount: -1,
      },
    },

    {
      new: true,

      session,

      runValidators: true,
    },
  ).lean();

  if (!updatedQueue) {
    throw new ApiError(
      409,
      "Queue capacity could not be updated safely.",
      [],
      QUEUE_EXECUTION_ERROR_CODES.INCONSISTENT_QUEUE_STATE,
    );
  }

  return updatedQueue;
};

// --------------------------------------------------
// Shared capacity-release execution engine
// --------------------------------------------------

const executeCapacityReleaseAction = async (
  userId: string,

  queueId: string,

  ticketId: string,

  config: CapacityReleaseConfig,
): Promise<QueueExecutionActionResponse> => {
  return withExecutionTransaction(async (session) => {
    const { businessId, queue } = await getOwnedExecutionQueue(
      userId,

      queueId,

      session,
    );

    const ticket = await findExecutionTicket(
      businessId,

      queue._id,

      ticketId,

      session,
    );

    // Repeated successful requests must not
    // release queue capacity more than once.

    if (ticket.status === config.targetStatus) {
      return buildExecutionActionResponse(
        config.action,

        businessId,

        queue,

        ticket._id,

        true,

        session,
      );
    }

    assertQueueExecutable(queue);

    assertValidTicketTransition(
      ticket.status,

      config.targetStatus,
    );

    if (!occupiesQueueCapacity(ticket.status)) {
      throw new ApiError(
        409,
        "This ticket does not occupy queue capacity.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.INVALID_TICKET_TRANSITION,
      );
    }

    const lockedQueue = await acquireQueueExecutionLock(
      businessId,

      queue,

      session,
    );

    const { currentCustomer, context } = await getExecutionState(
      businessId,

      lockedQueue,

      session,
    );

    assertConsistentQueue(context.hasConsistentState);

    if (
      config.requiresCurrentCustomer &&
      (!currentCustomer || !currentCustomer._id.equals(ticket._id))
    ) {
      throw new ApiError(
        409,
        "This ticket is not the current customer.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.INVALID_TICKET_TRANSITION,
      );
    }

    const updatedTicket = await Ticket.findOneAndUpdate(
      {
        _id: ticket._id,

        businessId,

        queueId: lockedQueue._id,

        status: ticket.status,
      },

      {
        $set: {
          status: config.targetStatus,

          [config.timestampField]: new Date(),
        },
      },

      {
        new: true,

        session,

        runValidators: true,
      },
    )
      .select(TICKET_RESPONSE_FIELDS)
      .lean();

    if (!updatedTicket) {
      throw new ApiError(
        409,
        "The customer's ticket has changed. Refresh and try again.",
        [],
        QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
      );
    }

    const updatedQueue = await releaseQueueCapacity(
      businessId,

      lockedQueue,

      session,
    );

    return buildExecutionActionResponse(
      config.action,

      businessId,

      updatedQueue,

      updatedTicket._id,

      false,

      session,
    );
  });
};

// --------------------------------------------------
// Complete customer service
// --------------------------------------------------

export const completeCustomerService = async (
  userId: string,

  queueId: string,

  ticketId: string,
): Promise<QueueExecutionActionResponse> => {
  return executeCapacityReleaseAction(
    userId,

    queueId,

    ticketId,

    {
      action: "COMPLETE_SERVICE",

      targetStatus: TicketStatus.COMPLETED,

      timestampField: "completedAt",

      requiresCurrentCustomer: true,
    },
  );
};

// --------------------------------------------------
// Skip customer
// --------------------------------------------------

export const skipCustomer = async (
  userId: string,

  queueId: string,

  ticketId: string,
): Promise<QueueExecutionActionResponse> => {
  return executeCapacityReleaseAction(
    userId,

    queueId,

    ticketId,

    {
      action: "SKIP_CUSTOMER",

      targetStatus: TicketStatus.SKIPPED,

      timestampField: "skippedAt",

      requiresCurrentCustomer: true,
    },
  );
};

// --------------------------------------------------
// Cancel customer ticket
// --------------------------------------------------

export const cancelBusinessTicket = async (
  userId: string,

  queueId: string,

  ticketId: string,
): Promise<QueueExecutionActionResponse> => {
  return executeCapacityReleaseAction(
    userId,

    queueId,

    ticketId,

    {
      action: "CANCEL_TICKET",

      targetStatus: TicketStatus.CANCELLED,

      timestampField: "cancelledAt",

      requiresCurrentCustomer: false,
    },
  );
};

// --------------------------------------------------
// Reserve queue capacity
// --------------------------------------------------

const reserveQueueCapacity = async (
  businessId: Types.ObjectId,

  queue: ExecutableQueue,

  session: ClientSession,
) => {
  const updatedQueue = await Queue.findOneAndUpdate(
    {
      _id: queue._id,

      businessId,

      isActive: true,

      status: queue.status,

      executionRevision: queue.executionRevision,

      activeTicketCount: {
        $gte: 0,
      },

      $or: [
        {
          maxCapacity: null,
        },

        {
          $expr: {
            $lt: ["$activeTicketCount", "$maxCapacity"],
          },
        },
      ],
    },

    {
      $inc: {
        activeTicketCount: 1,
      },
    },

    {
      new: true,

      session,

      runValidators: true,
    },
  ).lean();

  if (!updatedQueue) {
    throw new ApiError(
      409,

      "Queue capacity could not be reserved. The queue may be full or its configuration may have changed.",

      [],

      QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
    );
  }

  return updatedQueue;
};

// --------------------------------------------------
// Requeue skipped customer
// --------------------------------------------------

export const requeueCustomer = async (
  userId: string,

  queueId: string,

  ticketId: string,
): Promise<QueueExecutionActionResponse> => {
  return withExecutionTransaction(async (session) => {
    // ----------------------------------------------
    // Validate business ownership
    // ----------------------------------------------

    const { businessId, queue } = await getOwnedExecutionQueue(
      userId,

      queueId,

      session,
    );

    // ----------------------------------------------
    // Retrieve customer ticket
    // ----------------------------------------------

    const ticket = await findExecutionTicket(
      businessId,

      queue._id,

      ticketId,

      session,
    );

    // ----------------------------------------------
    // Handle repeated requeue requests
    // ----------------------------------------------

    if (ticket.status === TicketStatus.WAITING) {
      return buildExecutionActionResponse(
        "REQUEUE_CUSTOMER",

        businessId,

        queue,

        ticket._id,

        true,

        session,
      );
    }

    // ----------------------------------------------
    // Validate queue availability
    // ----------------------------------------------

    assertQueueExecutable(queue);

    // ----------------------------------------------
    // Validate ticket transition
    // ----------------------------------------------

    assertValidTicketTransition(
      ticket.status,

      TicketStatus.WAITING,
    );

    // ----------------------------------------------
    // Acquire execution lock
    // ----------------------------------------------

    const lockedQueue = await acquireQueueExecutionLock(
      businessId,

      queue,

      session,
    );

    // ----------------------------------------------
    // Validate queue consistency
    // ----------------------------------------------

    const { context } = await getExecutionState(
      businessId,

      lockedQueue,

      session,
    );

    assertConsistentQueue(context.hasConsistentState);

    // ----------------------------------------------
    // Validate available capacity
    // ----------------------------------------------

    if (!context.hasAvailableCapacity) {
      throw new ApiError(
        409,

        "This queue has reached its maximum capacity. Free a space before requeueing this customer.",

        [],

        QUEUE_EXECUTION_ERROR_CODES.QUEUE_CAPACITY_REACHED,
      );
    }

    // ----------------------------------------------
    // Determine new queue entry time
    // ----------------------------------------------

    const lastWaitingTicket = await Ticket.findOne({
      businessId,

      queueId: lockedQueue._id,

      status: TicketStatus.WAITING,
    })
      .select("queuedAt")
      .sort({
        queuedAt: -1,

        ticketNumber: -1,

        _id: -1,
      })
      .session(session)
      .lean();

    const currentTime = Date.now();

    const lastQueuedTime = lastWaitingTicket?.queuedAt.getTime() ?? 0;

    const newQueuedAt = new Date(
      Math.max(
        currentTime,

        lastQueuedTime + 1,
      ),
    );

    // ----------------------------------------------
    // Reserve queue capacity
    // ----------------------------------------------

    const updatedQueue = await reserveQueueCapacity(
      businessId,

      lockedQueue,

      session,
    );

    // ----------------------------------------------
    // Return customer to waiting queue
    // ----------------------------------------------

    const updatedTicket = await Ticket.findOneAndUpdate(
      {
        _id: ticket._id,

        businessId,

        queueId: updatedQueue._id,

        status: TicketStatus.SKIPPED,
      },

      {
        $set: {
          status: TicketStatus.WAITING,

          queuedAt: newQueuedAt,
        },

        $unset: {
          calledAt: 1,

          startedAt: 1,

          completedAt: 1,

          skippedAt: 1,

          cancelledAt: 1,
        },
      },

      {
        new: true,

        session,

        runValidators: true,
      },
    )
      .select(TICKET_RESPONSE_FIELDS)
      .lean();

    if (!updatedTicket) {
      throw new ApiError(
        409,

        "The customer's ticket has changed. Refresh and try again.",

        [],

        QUEUE_EXECUTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT,
      );
    }

    // ----------------------------------------------
    // Return updated execution response
    // ----------------------------------------------

    return buildExecutionActionResponse(
      "REQUEUE_CUSTOMER",

      businessId,

      updatedQueue,

      updatedTicket._id,

      false,

      session,
    );
  });
};
