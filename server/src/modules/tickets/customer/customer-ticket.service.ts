import mongoose, { type ClientSession } from "mongoose";

import { createHash } from "node:crypto";

import { Ticket, type ITicket } from "../ticket.model";

import { Business } from "../../businesses/business.model";

import { Queue } from "../../queues/queue.model";

import { TicketStatus } from "../../../types/enums";

import { ApiError } from "../../../utils/api-error";

import {
  CUSTOMER_CANCELLABLE_STATUSES,
  CUSTOMER_TICKET_ERROR_CODES,
} from "./customer-ticket.constants";

import { getQueueEstimation } from "../estimation/queue-estimation.service";

import type {
  CustomerTicketResponse,
  CancelCustomerTicketResponse,
} from "./customer-ticket.types";
import { publishTicketChanged } from "../../realtime/events";
import { recordNotificationEvent } from "../../notifications/notification-events";

type CustomerTicketDocument = mongoose.HydratedDocument<ITicket>;

const hashAccessToken = (accessToken: string): string => {
  return createHash("sha256").update(accessToken).digest("hex");
};

const toISOString = (value?: Date | null): string | null => {
  return value ? value.toISOString() : null;
};

const canCancelTicket = (status: TicketStatus): boolean => {
  return CUSTOMER_CANCELLABLE_STATUSES.includes(status);
};

const createTicketNotFoundError = (): ApiError => {
  return new ApiError(
    404,

    "This ticket is unavailable or the access credential is invalid.",

    [],

    CUSTOMER_TICKET_ERROR_CODES.NOT_FOUND,
  );
};

const findAuthorizedTicket = async (
  ticketId: string,

  accessTokenHash: string,

  databaseSession?: ClientSession,
): Promise<CustomerTicketDocument> => {
  const query = Ticket.findOne({
    _id: ticketId,

    accessTokenHash,
  });

  if (databaseSession) {
    query.session(databaseSession);
  }

  const ticket = await query;

  if (!ticket) {
    throw createTicketNotFoundError();
  }

  return ticket;
};

const buildCustomerTicketResponse = async (
  ticket: CustomerTicketDocument,

  databaseSession?: ClientSession,
): Promise<CustomerTicketResponse> => {
  const businessQuery = Business.findById(ticket.businessId).select(
    "name slug logoUrl address timezone isActive",
  );

  const queueQuery = Queue.findOne({
    _id: ticket.queueId,

    businessId: ticket.businessId,
  }).select("name slug status isActive");

  if (databaseSession) {
    businessQuery.session(databaseSession);

    queueQuery.session(databaseSession);
  }

  // Keep database operations sequential
  // when executing inside a transaction.

  const business = await businessQuery;

  const queue = await queueQuery;

  if (!business || !queue) {
    throw new ApiError(
      409,

      "The business or queue associated with this ticket is unavailable.",

      [],

      CUSTOMER_TICKET_ERROR_CODES.CONTEXT_UNAVAILABLE,
    );
  }

  const estimation = await getQueueEstimation({
    ticketId: ticket._id.toString(),

    businessId: ticket.businessId,

    queueId: ticket.queueId,

    ticketStatus: ticket.status,

    queueStatus: queue.status,

    isQueueActive: queue.isActive,

    isBusinessActive: business.isActive,

    databaseSession,
  });

  return {
    ticket: {
      id: ticket._id.toString(),

      ticketNumber: ticket.ticketNumber,

      ticketCode: ticket.ticketCode,

      customerName: ticket.customerName,

      serviceName: ticket.serviceName ?? "Selected service",

      estimatedServiceDuration: ticket.estimatedServiceDuration,

      status: ticket.status,

      joinedAt: ticket.joinedAt.toISOString(),

      queuedAt: ticket.queuedAt.toISOString(),

      calledAt: toISOString(ticket.calledAt),

      startedAt: toISOString(ticket.startedAt),

      completedAt: toISOString(ticket.completedAt),

      skippedAt: toISOString(ticket.skippedAt),

      cancelledAt: toISOString(ticket.cancelledAt),

      updatedAt: ticket.updatedAt.toISOString(),

      canCancel: canCancelTicket(ticket.status),
    },

    business: {
      name: business.name,

      slug: business.slug,

      logoUrl: business.logoUrl ?? null,

      address: business.address ?? null,

      timezone: business.timezone,

      isActive: business.isActive,
    },

    queue: {
      name: queue.name,

      slug: queue.slug,

      status: queue.status,

      isActive: queue.isActive,
    },

    estimation,
  };
};

export const getCustomerTicket = async (
  ticketId: string,

  accessToken: string,
): Promise<CustomerTicketResponse> => {
  const accessTokenHash = hashAccessToken(accessToken);

  const ticket = await findAuthorizedTicket(
    ticketId,

    accessTokenHash,
  );

  return buildCustomerTicketResponse(ticket);
};

export const cancelCustomerTicket = async (
  ticketId: string,

  accessToken: string,
): Promise<CancelCustomerTicketResponse> => {
  const accessTokenHash = hashAccessToken(accessToken);

  const databaseSession = await mongoose.startSession();
  let committedScope: { businessId: string; queueId: string; ticketId: string } | undefined;

  try {
    const result = await databaseSession.withTransaction(
      async (): Promise<CancelCustomerTicketResponse> => {
        // ----------------------------------------
        // Validate ticket ownership
        // ----------------------------------------

        const ticket = await findAuthorizedTicket(
          ticketId,

          accessTokenHash,

          databaseSession,
        );

        // ----------------------------------------
        // Handle repeated cancellation
        // ----------------------------------------

        if (ticket.status === TicketStatus.CANCELLED) {
          const response = await buildCustomerTicketResponse(
            ticket,

            databaseSession,
          );

          return {
            ...response,

            alreadyCancelled: true,
          };
        }

        // ----------------------------------------
        // Validate cancellation eligibility
        // ----------------------------------------

        if (!canCancelTicket(ticket.status)) {
          throw new ApiError(
            409,

            "This ticket can no longer be cancelled.",

            [],

            CUSTOMER_TICKET_ERROR_CODES.CANCELLATION_NOT_ALLOWED,
          );
        }

        // ----------------------------------------
        // Update queue capacity and revision first
        // ----------------------------------------

        const queueUpdate = await Queue.updateOne(
          {
            _id: ticket.queueId,

            businessId: ticket.businessId,

            activeTicketCount: {
              $gt: 0,
            },
          },

          {
            $inc: {
              activeTicketCount: -1,

              executionRevision: 1,
            },
          },

          {
            session: databaseSession,
          },
        );

        if (queueUpdate.modifiedCount !== 1) {
          throw new ApiError(
            409,

            "The queue could not be updated. Please contact the business.",

            [],

            CUSTOMER_TICKET_ERROR_CODES.QUEUE_COUNTER_CONFLICT,
          );
        }

        // ----------------------------------------
        // Update ticket status
        // ----------------------------------------

        const updatedTicket = await Ticket.findOneAndUpdate(
          {
            _id: ticket._id,

            businessId: ticket.businessId,

            queueId: ticket.queueId,

            accessTokenHash,

            status: ticket.status,
          },

          {
            $set: {
              status: TicketStatus.CANCELLED,

              cancelledAt: new Date(),
            },
          },

          {
            session: databaseSession,

            returnDocument: "after",

            runValidators: true,
          },
        );

        if (!updatedTicket) {
          throw new ApiError(
            409,

            "The ticket status has changed. Refresh your ticket and try again.",

            [],

            CUSTOMER_TICKET_ERROR_CODES.CANCELLATION_CONFLICT,
          );
        }
        await recordNotificationEvent({
          eventType: "ticket.cancelled",
          businessId: updatedTicket.businessId,
          queueId: updatedTicket.queueId,
          ticketId: updatedTicket._id,
          actorType: "customer",
          sourceEventId: `${updatedTicket._id.toString()}:${updatedTicket.updatedAt?.getTime() ?? Date.now()}`,
        }, databaseSession);
        committedScope = {
          businessId: updatedTicket.businessId.toString(),
          queueId: updatedTicket.queueId.toString(),
          ticketId: updatedTicket._id.toString(),
        };

        // ----------------------------------------
        // Build updated customer response
        // ----------------------------------------

        const response = await buildCustomerTicketResponse(
          updatedTicket,

          databaseSession,
        );

        return {
          ...response,

          alreadyCancelled: false,
        };
      },

      {
        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },

        readPreference: "primary",
      },
    );
    if (!result.alreadyCancelled && committedScope) {
      publishTicketChanged({
        ...committedScope,
        action: "ticket.cancelled",
      });
    }
    return result;
  } finally {
    await databaseSession.endSession();
  }
};
