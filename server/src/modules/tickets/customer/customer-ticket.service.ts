
import mongoose, {
  type ClientSession,
} from "mongoose";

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

import type {
  CustomerTicketResponse,
  CancelCustomerTicketResponse,
} from "./customer-ticket.types";

type CustomerTicketDocument =
  mongoose.HydratedDocument<ITicket>;

const hashAccessToken = (
  accessToken: string
): string => {
  return createHash("sha256")
    .update(accessToken)
    .digest("hex");
};

const toISOString = (
  value?: Date | null
): string | null => {
  return value
    ? value.toISOString()
    : null;
};

const canCancelTicket = (
  status: TicketStatus
): boolean => {
  return CUSTOMER_CANCELLABLE_STATUSES.includes(
    status
  );
};

const createTicketNotFoundError = (): ApiError => {
  return new ApiError(
    404,

    "This ticket is unavailable or the access credential is invalid.",

    [],

    CUSTOMER_TICKET_ERROR_CODES.NOT_FOUND
  );
};

const findAuthorizedTicket = async (
  ticketId: string,

  accessTokenHash: string,

  databaseSession?: ClientSession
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

  databaseSession?: ClientSession
): Promise<CustomerTicketResponse> => {
  const businessQuery = Business.findById(
    ticket.businessId
  ).select(
    "name slug logoUrl address timezone isActive"
  );

  const queueQuery = Queue.findOne({
    _id: ticket.queueId,

    businessId: ticket.businessId,
  }).select(
    "name slug status isActive"
  );

  if (databaseSession) {
    businessQuery.session(databaseSession);

    queueQuery.session(databaseSession);
  }

  // Execute sequentially because parallel
  // operations are not supported inside
  // MongoDB transactions.

  const business = await businessQuery;

  const queue = await queueQuery;

  if (!business || !queue) {
    throw new ApiError(
      409,

      "The business or queue associated with this ticket is unavailable.",

      [],

      CUSTOMER_TICKET_ERROR_CODES.CONTEXT_UNAVAILABLE
    );
  }

  return {
    ticket: {
      id: ticket._id.toString(),

      ticketNumber:
        ticket.ticketNumber,

      ticketCode:
        ticket.ticketCode,

      customerName:
        ticket.customerName,

      serviceName:
        ticket.serviceName ??
        "Selected service",

      estimatedServiceDuration:
        ticket.estimatedServiceDuration,

      status:
        ticket.status,

      joinedAt:
        ticket.joinedAt.toISOString(),

      queuedAt:
        ticket.queuedAt.toISOString(),

      calledAt:
        toISOString(ticket.calledAt),

      startedAt:
        toISOString(ticket.startedAt),

      completedAt:
        toISOString(ticket.completedAt),

      skippedAt:
        toISOString(ticket.skippedAt),

      cancelledAt:
        toISOString(ticket.cancelledAt),

      updatedAt:
        ticket.updatedAt.toISOString(),

      canCancel:
        canCancelTicket(ticket.status),
    },

    business: {
      name:
        business.name,

      slug:
        business.slug,

      logoUrl:
        business.logoUrl ?? null,

      address:
        business.address ?? null,

      timezone:
        business.timezone,

      isActive:
        business.isActive,
    },

    queue: {
      name:
        queue.name,

      slug:
        queue.slug,

      status:
        queue.status,

      isActive:
        queue.isActive,
    },
  };
};

export const getCustomerTicket = async (
  ticketId: string,

  accessToken: string
): Promise<CustomerTicketResponse> => {
  const accessTokenHash =
    hashAccessToken(accessToken);

  const ticket =
    await findAuthorizedTicket(
      ticketId,

      accessTokenHash
    );

  return buildCustomerTicketResponse(
    ticket
  );
};

export const cancelCustomerTicket = async (
  ticketId: string,

  accessToken: string
): Promise<CancelCustomerTicketResponse> => {
  const accessTokenHash =
    hashAccessToken(accessToken);

  const databaseSession =
    await mongoose.startSession();

  try {
    const result =
      await databaseSession.withTransaction(
        async (): Promise<CancelCustomerTicketResponse> => {
          const ticket =
            await findAuthorizedTicket(
              ticketId,

              accessTokenHash,

              databaseSession
            );

          // Cancellation is idempotent.
          // A previously cancelled ticket
          // must not release capacity again.

          if (
            ticket.status ===
            TicketStatus.CANCELLED
          ) {
            const response =
              await buildCustomerTicketResponse(
                ticket,

                databaseSession
              );

            return {
              ...response,

              alreadyCancelled: true,
            };
          }

          if (
            !canCancelTicket(
              ticket.status
            )
          ) {
            throw new ApiError(
              409,

              "This ticket can no longer be cancelled.",

              [],

              CUSTOMER_TICKET_ERROR_CODES.CANCELLATION_NOT_ALLOWED
            );
          }

          const now = new Date();

          const updatedTicket =
            await Ticket.findOneAndUpdate(
              {
                _id: ticket._id,

                businessId:
                  ticket.businessId,

                queueId:
                  ticket.queueId,

                accessTokenHash,

                status: {
                  $in: CUSTOMER_CANCELLABLE_STATUSES,
                },
              },

              {
                $set: {
                  status:
                    TicketStatus.CANCELLED,

                  cancelledAt: now,
                },
              },

              {
                session:
                  databaseSession,

                returnDocument:
                  "after",

                runValidators: true,
              }
            );

          if (!updatedTicket) {
            throw new ApiError(
              409,

              "The ticket status has changed. Refresh your ticket and try again.",

              [],

              CUSTOMER_TICKET_ERROR_CODES.CANCELLATION_CONFLICT
            );
          }

          // Release exactly one active
          // queue space. Never allow the
          // active counter to become negative.

          const queueUpdate =
            await Queue.updateOne(
              {
                _id: ticket.queueId,

                businessId:
                  ticket.businessId,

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
                session:
                  databaseSession,
              }
            );

          if (
            queueUpdate.modifiedCount !== 1
          ) {
            throw new ApiError(
              409,

              "The queue could not be updated. Please contact the business.",

              [],

              CUSTOMER_TICKET_ERROR_CODES.QUEUE_COUNTER_CONFLICT
            );
          }

          const response =
            await buildCustomerTicketResponse(
              updatedTicket,

              databaseSession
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
        }
      );

    return result;
  } finally {
    await databaseSession.endSession();
  }
};
 