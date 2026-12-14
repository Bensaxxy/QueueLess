
import type {
  ClientSession,
  Types,
} from "mongoose";

import { Ticket } from "../ticket.model";

import type {
  QueueStatus,
  TicketStatus,
} from "../../../types/enums";

import {
  ESTIMATION_ACTIVE_STATUSES,
} from "./queue-estimation.constants";

import {
  calculateQueueEstimation,
} from "./queue-estimation.utils";

import type {
  QueueEstimationResult,
  QueueEstimationTicket,
} from "./queue-estimation.types";

interface GetQueueEstimationInput {
  ticketId: string;

  businessId: string | Types.ObjectId;

  queueId: string | Types.ObjectId;

  ticketStatus: TicketStatus;

  queueStatus: QueueStatus;

  isQueueActive: boolean;

  isBusinessActive: boolean;

  databaseSession?: ClientSession;
}

export const getQueueEstimation = async (
  input: GetQueueEstimationInput
): Promise<QueueEstimationResult> => {
  const {
    ticketId,
    businessId,
    queueId,
    ticketStatus,
    queueStatus,
    isQueueActive,
    isBusinessActive,
    databaseSession,
  } = input;

  const query = Ticket.find({
    businessId,

    queueId,

    status: {
      $in: ESTIMATION_ACTIVE_STATUSES,
    },
  })
    .select(
      "_id ticketNumber status estimatedServiceDuration queuedAt calledAt startedAt"
    )
    .lean();

  if (databaseSession) {
    query.session(databaseSession);
  }

  const activeTickets = await query;

  const tickets: QueueEstimationTicket[] =
    activeTickets.map((ticket) => ({
      id: ticket._id.toString(),

      ticketNumber:
        ticket.ticketNumber,

      status:
        ticket.status,

      estimatedServiceDuration:
        ticket.estimatedServiceDuration,

      queuedAt:
        ticket.queuedAt,

      calledAt:
        ticket.calledAt ?? null,

      startedAt:
        ticket.startedAt ?? null,
    }));

  return calculateQueueEstimation({
    ticketId,

    ticketStatus,

    queueStatus,

    isQueueActive,

    isBusinessActive,

    tickets,

    calculatedAt: new Date(),
  });
};
