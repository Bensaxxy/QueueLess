
import type { Types } from "mongoose";

import {
  QueueStatus,
  TicketStatus,
} from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import {
  ACTIVE_TICKET_STATUSES,
  ALLOWED_TICKET_TRANSITIONS,
  EXECUTABLE_QUEUE_STATUSES,
  QUEUE_EXECUTION_ERROR_CODES,
} from "./queue-execution.constants";

import type {
  BusinessTicketResponse,
  TicketActionPermissions,
} from "./queue-execution.types";

export interface ExecutionActionContext {
  queueStatus: QueueStatus;

  isQueueActive: boolean;

  hasActiveCustomer: boolean;

  nextTicketId: string | null;

  hasAvailableCapacity: boolean;

  hasConsistentState: boolean;
}

interface TicketResponseSource {
  _id: Types.ObjectId;

  businessId: Types.ObjectId;

  queueId: Types.ObjectId;

  serviceId: Types.ObjectId;

  ticketNumber: number;

  ticketCode: string;

  customerName: string;

  customerEmail?: string | null;

  customerPhone?: string | null;

  serviceName?: string | null;

  estimatedServiceDuration: number;

  status: TicketStatus;

  joinedAt: Date;

  queuedAt: Date;

  calledAt?: Date | null;

  startedAt?: Date | null;

  completedAt?: Date | null;

  skippedAt?: Date | null;

  cancelledAt?: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

export const escapeRegex = (
  value: string
): string => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

export const occupiesQueueCapacity = (
  status: TicketStatus
): boolean => {
  return ACTIVE_TICKET_STATUSES.includes(
    status
  );
};

export const isValidTicketTransition = (
  currentStatus: TicketStatus,
  nextStatus: TicketStatus
): boolean => {
  return (
    ALLOWED_TICKET_TRANSITIONS[
      currentStatus
    ]?.includes(nextStatus) ?? false
  );
};

export const assertValidTicketTransition = (
  currentStatus: TicketStatus,
  nextStatus: TicketStatus
): void => {
  if (
    !isValidTicketTransition(
      currentStatus,
      nextStatus
    )
  ) {
    throw new ApiError(
      409,
      `Cannot change a ticket from ${currentStatus} to ${nextStatus}.`,
      [],
      QUEUE_EXECUTION_ERROR_CODES
        .INVALID_TICKET_TRANSITION
    );
  }
};

export const canProcessQueue = (
  status: QueueStatus,
  isActive: boolean
): boolean => {
  return (
    isActive &&
    EXECUTABLE_QUEUE_STATUSES.includes(
      status
    )
  );
};

export const getTicketActionPermissions = (
  ticketId: string,
  status: TicketStatus,
  context: ExecutionActionContext
): TicketActionPermissions => {
  const canProcess =
    canProcessQueue(
      context.queueStatus,
      context.isQueueActive
    ) &&
    context.hasConsistentState;

  return {
    canCall:
      canProcess &&
      status === TicketStatus.WAITING &&
      !context.hasActiveCustomer &&
      context.nextTicketId === ticketId,

    canStart:
      canProcess &&
      status === TicketStatus.CALLED,

    canComplete:
      canProcess &&
      status === TicketStatus.IN_SERVICE,

    canSkip:
      canProcess &&
      status === TicketStatus.CALLED,

    canCancel:
      context.hasConsistentState &&
      (
        status === TicketStatus.WAITING ||
        status === TicketStatus.CALLED
      ),

    canRequeue:
      canProcess &&
      status === TicketStatus.SKIPPED &&
      context.hasAvailableCapacity,
  };
};

const toNullableISOString = (
  date?: Date | null
): string | null => {
  return date
    ? date.toISOString()
    : null;
};

export const serializeBusinessTicket = (
  ticket: TicketResponseSource,
  context: ExecutionActionContext
): BusinessTicketResponse => {
  const id = ticket._id.toString();

  return {
    id,

    businessId:
      ticket.businessId.toString(),

    queueId:
      ticket.queueId.toString(),

    serviceId:
      ticket.serviceId.toString(),

    ticketNumber:
      ticket.ticketNumber,

    ticketCode:
      ticket.ticketCode,

    customerName:
      ticket.customerName,

    customerEmail:
      ticket.customerEmail ?? null,

    customerPhone:
      ticket.customerPhone ?? null,

    serviceName:
      ticket.serviceName ??
      "Service unavailable",

    estimatedServiceDuration:
      ticket.estimatedServiceDuration,

    status:
      ticket.status,

    joinedAt:
      ticket.joinedAt.toISOString(),

    queuedAt:
      ticket.queuedAt.toISOString(),

    calledAt:
      toNullableISOString(
        ticket.calledAt
      ),

    startedAt:
      toNullableISOString(
        ticket.startedAt
      ),

    completedAt:
      toNullableISOString(
        ticket.completedAt
      ),

    skippedAt:
      toNullableISOString(
        ticket.skippedAt
      ),

    cancelledAt:
      toNullableISOString(
        ticket.cancelledAt
      ),

    createdAt:
      ticket.createdAt.toISOString(),

    updatedAt:
      ticket.updatedAt.toISOString(),

    actions:
      getTicketActionPermissions(
        id,
        ticket.status,
        context
      ),
  };
};
