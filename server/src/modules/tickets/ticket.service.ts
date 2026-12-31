import mongoose from "mongoose";

import { createHash, timingSafeEqual } from "node:crypto";

import { Business } from "../businesses/business.model";

import { Queue } from "../queues/queue.model";

import { Service } from "../services/service.model";

import { Ticket } from "./ticket.model";

import { QueueStatus, TicketStatus } from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import { TICKET_CONFIG, TICKET_ERROR_CODES } from "./ticket.constants";

import type { JoinQueueInput } from "./ticket.validation";

import type { JoinQueueResponse } from "./ticket.types";
import { publishTicketChanged } from "../realtime/events";
import { recordNotificationEvent } from "../notifications/notification-events";
import { NotificationPreference } from "../notifications/notification-preference.model";

const hashValue = (value: string): string => {
  return createHash("sha256").update(value).digest("hex");
};

const hashesMatch = (first: string, second: string): boolean => {
  const firstBuffer = Buffer.from(first, "hex");

  const secondBuffer = Buffer.from(second, "hex");

  if (firstBuffer.length !== secondBuffer.length) {
    return false;
  }

  return timingSafeEqual(firstBuffer, secondBuffer);
};

const createRequestFingerprint = (input: JoinQueueInput): string => {
  return hashValue(
    JSON.stringify({
      customerName: input.customerName,

      customerEmail: input.customerEmail ?? null,

      emailNotifications: input.emailNotifications,

      customerPhone: input.customerPhone ?? null,

      serviceId: input.serviceId,
    }),
  );
};

const generateTicketCode = (prefix: string, ticketNumber: number): string => {
  return `${prefix}-${String(ticketNumber).padStart(
    TICKET_CONFIG.TICKET_NUMBER_PADDING,
    "0",
  )}`;
};

const isDuplicateKeyError = (
  error: unknown,
): error is {
  code: number;
  keyPattern?: Record<string, number>;
} => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

export const joinQueue = async (
  businessSlug: string,

  queueSlug: string,

  input: JoinQueueInput,

  accessToken: string,
): Promise<JoinQueueResponse> => {
  const accessTokenHash = hashValue(accessToken);

  const requestFingerprint = createRequestFingerprint(input);

  const databaseSession = await mongoose.startSession();
  let committedScope: { businessId: string; queueId: string; ticketId: string; executionRevision: number } | undefined;

  try {
    const result = await databaseSession.withTransaction(
      async (): Promise<JoinQueueResponse> => {
        const business = await Business.findOne({
          slug: businessSlug,
        }).session(databaseSession);

        if (!business) {
          throw new ApiError(
            404,

            "This queue does not exist.",

            [],

            TICKET_ERROR_CODES.QUEUE_NOT_FOUND,
          );
        }

        const queue = await Queue.findOne({
          businessId: business._id,

          slug: queueSlug,
        }).session(databaseSession);

        if (!queue) {
          throw new ApiError(
            404,

            "This queue does not exist.",

            [],

            TICKET_ERROR_CODES.QUEUE_NOT_FOUND,
          );
        }

        // Check whether this request
        // has already created a ticket.

        const existingTicket = await Ticket.findOne({
          queueId: queue._id,

          requestId: input.requestId,
        })
          .select("+accessTokenHash +requestFingerprint")
          .session(databaseSession);

        if (existingTicket) {
          const sameAccessToken = hashesMatch(
            existingTicket.accessTokenHash,

            accessTokenHash,
          );

          const sameRequest =
            existingTicket.requestFingerprint === requestFingerprint;

          if (!sameAccessToken || !sameRequest) {
            throw new ApiError(
              409,

              "This request identifier has already been used.",

              [],

              TICKET_ERROR_CODES.REQUEST_CONFLICT,
            );
          }

          return {
            ticket: {
              id: existingTicket._id.toString(),

              ticketNumber: existingTicket.ticketNumber,

              ticketCode: existingTicket.ticketCode,

              customerName: existingTicket.customerName,

              serviceName: existingTicket.serviceName ?? "Selected service",

              estimatedServiceDuration: existingTicket.estimatedServiceDuration,

              status: existingTicket.status,

              joinedAt: existingTicket.joinedAt.toISOString(),

              queuedAt: existingTicket.queuedAt.toISOString(),
            },

            business: {
              name: business.name,

              slug: business.slug,

              logoUrl: business.logoUrl ?? null,
            },

            queue: {
              name: queue.name,

              slug: queue.slug,
            },

            alreadyCreated: true,
          };
        }

        if (!business.isActive || !queue.isActive) {
          throw new ApiError(
            404,

            "This queue is currently unavailable.",

            [],

            TICKET_ERROR_CODES.QUEUE_NOT_FOUND,
          );
        }

        if (queue.status !== QueueStatus.OPEN) {
          throw new ApiError(
            409,

            "This queue is not accepting new customers.",

            [],

            TICKET_ERROR_CODES.QUEUE_NOT_OPEN,
          );
        }

        const service = await Service.findOne({
          _id: input.serviceId,

          businessId: business._id,

          isActive: true,
        }).session(databaseSession);

        const isAssigned = queue.serviceIds.some(
          (serviceId) => serviceId.toString() === input.serviceId,
        );

        if (!service || !isAssigned) {
          throw new ApiError(
            409,

            "The selected service is no longer available.",

            [],

            TICKET_ERROR_CODES.SERVICE_UNAVAILABLE,
          );
        }

        // Atomically reserve a queue
        // space and allocate a number.

        const reservedQueue = await Queue.findOneAndUpdate(
          {
            _id: queue._id,

            businessId: business._id,

            isActive: true,

            status: QueueStatus.OPEN,

            serviceIds: service._id,

            executionRevision: queue.executionRevision,

            nextTicketNumber: {
              $gte: 1,

              $lt: Number.MAX_SAFE_INTEGER,
            },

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
              nextTicketNumber: 1,

              activeTicketCount: 1,

              executionRevision: 1,
            },
          },

          {
            session: databaseSession,

            returnDocument: "before",
          },
        );

        if (!reservedQueue) {
          const isFull =
            queue.maxCapacity != null &&
            queue.activeTicketCount >= queue.maxCapacity;

          throw new ApiError(
            409,

            isFull
              ? "This queue has reached its maximum capacity."
              : "The queue has changed. Please refresh and try again.",

            [],

            isFull
              ? TICKET_ERROR_CODES.QUEUE_FULL
              : TICKET_ERROR_CODES.TICKET_CREATION_CONFLICT,
          );
        }

        const ticketNumber = reservedQueue.nextTicketNumber;

        const ticketCode = generateTicketCode(
          reservedQueue.ticketPrefix,

          ticketNumber,
        );

        const now = new Date();

        const ticket = new Ticket({
          businessId: business._id,

          queueId: queue._id,

          serviceId: service._id,

          requestId: input.requestId,

          requestFingerprint,

          ticketNumber,

          ticketCode,

          customerName: input.customerName,

          customerEmail: input.customerEmail,

          customerPhone: input.customerPhone,

          accessTokenHash,

          serviceName: service.name,

          estimatedServiceDuration: service.estimatedDuration,

          status: TicketStatus.WAITING,

          joinedAt: now,

          queuedAt: now,
        });

        await ticket.save({
          session: databaseSession,
        });
        await recordNotificationEvent({
          eventType: "ticket.created",
          businessId: business._id,
          queueId: queue._id,
          ticketId: ticket._id,
          actorType: "customer",
          sourceEventId: input.requestId,
        }, databaseSession);
        if (queue.maxCapacity != null) {
          const nextActiveCount = queue.activeTicketCount + 1;
          const threshold = Math.ceil(queue.maxCapacity * 0.8);
          const reachedCapacity = queue.activeTicketCount < queue.maxCapacity && nextActiveCount >= queue.maxCapacity;
          const crossedApproachingThreshold = queue.activeTicketCount < threshold && nextActiveCount >= threshold;
          if (reachedCapacity || crossedApproachingThreshold) {
            await recordNotificationEvent({
              eventType: reachedCapacity ? "queue.capacity_reached" : "queue.capacity_approaching",
              businessId: business._id,
              queueId: queue._id,
              sourceEventId: `${input.requestId}:capacity:${reachedCapacity ? "full" : "approaching"}`,
            }, databaseSession);
          }
        }
        if (input.emailNotifications && input.customerEmail) {
          await NotificationPreference.updateOne(
            { recipientKey: `customer:${ticket._id.toString()}` },
            {
              $setOnInsert: {
                recipientType: "customer",
                recipientKey: `customer:${ticket._id.toString()}`,
                recipientTicketId: ticket._id,
                businessId: business._id,
                channels: { inApp: true, email: true, push: false },
              },
            },
            { upsert: true, session: databaseSession, runValidators: true },
          );
        }
        committedScope = {
          businessId: business._id.toString(),
          queueId: queue._id.toString(),
          ticketId: ticket._id.toString(),
          executionRevision: queue.executionRevision + 1,
        };

        return {
          ticket: {
            id: ticket._id.toString(),

            ticketNumber: ticket.ticketNumber,

            ticketCode: ticket.ticketCode,

            customerName: ticket.customerName,

            serviceName: service.name,

            estimatedServiceDuration: ticket.estimatedServiceDuration,

            status: ticket.status,

            joinedAt: ticket.joinedAt.toISOString(),

            queuedAt: ticket.queuedAt.toISOString(),
          },

          business: {
            name: business.name,

            slug: business.slug,

            logoUrl: business.logoUrl ?? null,
          },

          queue: {
            name: queue.name,

            slug: queue.slug,
          },

          alreadyCreated: false,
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

    if (!result.alreadyCreated && committedScope) {
      publishTicketChanged({
        ...committedScope,
        action: "ticket.created",
        requestId: input.requestId,
      });
    }
    return result;
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      if (error.keyPattern?.accessTokenHash) {
        throw new ApiError(
          409,

          "This ticket access credential has already been used.",

          [],

          TICKET_ERROR_CODES.ACCESS_TOKEN_CONFLICT,
        );
      }

      throw new ApiError(
        409,

        "A conflicting ticket request was detected. Retry using the same request identifier.",

        [],

        TICKET_ERROR_CODES.TICKET_CREATION_CONFLICT,
      );
    }

    throw error;
  } finally {
    await databaseSession.endSession();
  }
};
