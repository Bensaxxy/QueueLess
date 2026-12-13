
import { Business } from "../businesses/business.model";

import { Queue } from "../queues/queue.model";

import { Service } from "../services/service.model";

import { QueueStatus } from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import type {
  PublicQueueResponse,
  PublicQueueAvailability,
} from "./public-queue.types";

export const getPublicQueue = async (
  businessSlug: string,
  queueSlug: string
): Promise<PublicQueueResponse> => {
  const business = await Business.findOne({
    slug: businessSlug,
    isActive: true,
  })
    .select(
      "name slug description logoUrl address timezone"
    )
    .lean();

  if (!business) {
    throw new ApiError(
      404,
      "This queue is unavailable or does not exist.",
      [],
      "PUBLIC_QUEUE_NOT_FOUND"
    );
  }

  const queue = await Queue.findOne({
    businessId: business._id,
    slug: queueSlug,
    isActive: true,
  })
    .select(
      "name slug description status serviceIds maxCapacity activeTicketCount"
    )
    .lean();

  if (!queue) {
    throw new ApiError(
      404,
      "This queue is unavailable or does not exist.",
      [],
      "PUBLIC_QUEUE_NOT_FOUND"
    );
  }

  const services = await Service.find({
    _id: {
      $in: queue.serviceIds,
    },

    businessId: business._id,

    isActive: true,
  })
    .select(
      "name description estimatedDuration"
    )
    .sort({
      name: 1,
    })
    .lean();

  const maxCapacity =
    queue.maxCapacity ?? null;

  const activeTicketCount =
    queue.activeTicketCount;

  const availableCapacity =
    maxCapacity === null
      ? null
      : Math.max(
          0,
          maxCapacity - activeTicketCount
        );

  const isFull =
    maxCapacity !== null &&
    activeTicketCount >= maxCapacity;

  let availability: PublicQueueAvailability;

  if (queue.status === QueueStatus.CLOSED) {
    availability = "CLOSED";
  } else if (
    queue.status === QueueStatus.PAUSED
  ) {
    availability = "PAUSED";
  } else if (services.length === 0) {
    availability = "NO_SERVICES";
  } else if (isFull) {
    availability = "FULL";
  } else {
    availability = "AVAILABLE";
  }

  return {
    business: {
      name: business.name,

      slug: business.slug,

      description:
        business.description ?? null,

      logoUrl:
        business.logoUrl ?? null,

      address:
        business.address ?? null,

      timezone: business.timezone,
    },

    queue: {
      name: queue.name,

      slug: queue.slug,

      description:
        queue.description ?? null,

      status: queue.status,

      maxCapacity,

      activeTicketCount,

      availableCapacity,

      isFull,

      canJoin:
        availability === "AVAILABLE",

      availability,
    },

    services: services.map((service) => ({
      id: service._id.toString(),

      name: service.name,

      description:
        service.description ?? null,

      estimatedDuration:
        service.estimatedDuration,
    })),
  };
};
