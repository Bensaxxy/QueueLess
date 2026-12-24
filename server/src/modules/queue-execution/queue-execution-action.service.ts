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
  serializeBusinessTicket,
} from "./queue-execution.utils";

import { withExecutionTransaction } from "./queue-execution.transaction";

import type {
  QueueExecutionAction,
  QueueExecutionActionResponse,
} from "./queue-execution.types";

interface ExecutableQueue {
  _id: Types.ObjectId;

  status: QueueStatus;

  isActive: boolean;

  maxCapacity: number | null;

  activeTicketCount: number;

  executionRevision: number;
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
// Acquire queue execution write lock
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
  const ticket = await Ticket.findOne({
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

      QUEUE_EXECUTION_ERROR_CODES.TICKET_NOT_FOUND,
    );
  }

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

    const now = new Date();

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

          calledAt: now,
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

    const ticket = await Ticket.findOne({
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

        QUEUE_EXECUTION_ERROR_CODES.TICKET_NOT_FOUND,
      );
    }

    // Idempotent service start.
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

    if (
      !currentCustomer ||
      currentCustomer._id.toString() !== ticket._id.toString()
    ) {
      throw new ApiError(
        409,

        "This ticket is not the current called customer.",

        [],

        QUEUE_EXECUTION_ERROR_CODES.INVALID_TICKET_TRANSITION,
      );
    }

    const now = new Date();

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

          startedAt: now,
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
