import mongoose, { Types, type QueryFilter } from "mongoose";

import { randomBytes } from "node:crypto";

import { Business } from "../businesses/business.model";

import { Service } from "../services/service.model";

import { Queue, type IQueue, type QueueDocument } from "./queue.model";

import { QueueStatus } from "../../types/enums";

import { ApiError } from "../../utils/api-error";

import {
  QUEUE_CONFIG,
  QUEUE_MESSAGES,
  QUEUE_ERROR_CODES,
} from "./queue.constants";

import type {
  PublicQueue,
  QueueListResponse,
  QueueServiceSummary,
} from "./queue.types";

import type {
  CreateQueueInput,
  UpdateQueueInput,
  QueueListQuery,
} from "./queue.validation";
import { publishQueueChanged } from "../realtime/events";
import { recordNotificationEvent } from "../notifications/notification-events";

// ========================================
// Business ownership
// ========================================

const getOwnedBusinessId = async (ownerId: string): Promise<Types.ObjectId> => {
  const business = await Business.findOne({
    ownerId,
  }).select("_id isActive");

  if (!business) {
    throw new ApiError(404, QUEUE_MESSAGES.BUSINESS_NOT_FOUND);
  }

  if (!business.isActive) {
    throw new ApiError(403, QUEUE_MESSAGES.BUSINESS_INACTIVE);
  }

  return business._id;
};

// ========================================
// Queue ownership
// ========================================

const findOwnedQueue = async (
  businessId: Types.ObjectId,
  queueId: string,
): Promise<QueueDocument> => {
  const queue = await Queue.findOne({
    _id: queueId,
    businessId,
  });

  if (!queue) {
    throw new ApiError(
      404,
      QUEUE_MESSAGES.NOT_FOUND,
      [],
      QUEUE_ERROR_CODES.NOT_FOUND,
    );
  }

  return queue;
};

const ensureQueueIsActive = (queue: QueueDocument): void => {
  if (!queue.isActive) {
    throw new ApiError(
      409,
      QUEUE_MESSAGES.ARCHIVED_QUEUE,
      [],
      QUEUE_ERROR_CODES.ARCHIVED,
    );
  }
};

// ========================================
// Service validation
// ========================================

const validateAssignedServices = async (
  businessId: Types.ObjectId,
  serviceIds: string[],
): Promise<void> => {
  const count = await Service.countDocuments({
    _id: {
      $in: serviceIds,
    },

    businessId,

    isActive: true,
  });

  if (count !== serviceIds.length) {
    throw new ApiError(
      400,
      QUEUE_MESSAGES.INVALID_SERVICES,
      [],
      QUEUE_ERROR_CODES.INVALID_SERVICES,
    );
  }
};

const ensureQueueHasActiveServices = async (
  queue: QueueDocument,
): Promise<void> => {
  const activeService = await Service.exists({
    _id: {
      $in: queue.serviceIds,
    },

    businessId: queue.businessId,

    isActive: true,
  });

  if (!activeService) {
    throw new ApiError(
      409,
      QUEUE_MESSAGES.SERVICES_REQUIRED,
      [],
      QUEUE_ERROR_CODES.SERVICES_REQUIRED,
    );
  }
};

// ========================================
// Queue slug generation
// ========================================

const createQueueSlug = (name: string): string => {
  const base =
    name
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .trim()
      .replace(/&/g, " and ")
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, QUEUE_CONFIG.MAX_SLUG_LENGTH - 9)
      .replace(/-+$/g, "") || "queue";

  const suffix = randomBytes(4).toString("hex");

  return `${base}-${suffix}`;
};

// ========================================
// Response serialization
// ========================================

const getServiceSummaryMap = async (
  businessId: Types.ObjectId,
  serviceIds: Types.ObjectId[],
): Promise<Map<string, QueueServiceSummary>> => {
  const services = await Service.find({
    businessId,

    _id: {
      $in: serviceIds,
    },
  })
    .select("_id name estimatedDuration isActive")
    .lean();

  return new Map(
    services.map((service) => [
      service._id.toString(),

      {
        id: service._id.toString(),

        name: service.name,

        estimatedDuration: service.estimatedDuration,

        isActive: service.isActive,
      },
    ]),
  );
};

const toPublicQueue = (
  queue: QueueDocument,

  serviceMap: Map<string, QueueServiceSummary>,
): PublicQueue => {
  const serviceIds = (queue.serviceIds ?? []).map((serviceId) =>
    serviceId.toString(),
  );

  const maxCapacity = queue.maxCapacity ?? null;

  const activeTicketCount = queue.activeTicketCount ?? 0;

  return {
    id: queue._id.toString(),

    businessId: queue.businessId.toString(),

    name: queue.name,

    slug: queue.slug,

    description: queue.description ?? null,

    serviceIds,

    services: serviceIds
      .map((id) => serviceMap.get(id))
      .filter(
        (service): service is QueueServiceSummary => service !== undefined,
      ),

    ticketPrefix: queue.ticketPrefix,

    status: queue.status,

    maxCapacity,

    activeTicketCount,

    availableCapacity:
      maxCapacity === null
        ? null
        : Math.max(0, maxCapacity - activeTicketCount),

    isFull: maxCapacity !== null && activeTicketCount >= maxCapacity,

    isActive: queue.isActive,

    createdAt: queue.createdAt.toISOString(),

    updatedAt: queue.updatedAt.toISOString(),
  };
};

const serializeQueue = async (queue: QueueDocument): Promise<PublicQueue> => {
  const serviceMap = await getServiceSummaryMap(
    queue.businessId,
    queue.serviceIds ?? [],
  );

  return toPublicQueue(queue, serviceMap);
};

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const throwUpdateConflict = (): never => {
  throw new ApiError(
    409,
    QUEUE_MESSAGES.UPDATE_CONFLICT,
    [],
    QUEUE_ERROR_CODES.UPDATE_CONFLICT,
  );
};

// ========================================
// Create queue
// ========================================

export const createQueue = async (
  ownerId: string,
  input: CreateQueueInput,
): Promise<PublicQueue> => {
  const businessId = await getOwnedBusinessId(ownerId);

  await validateAssignedServices(businessId, input.serviceIds);

  for (
    let attempt = 0;
    attempt < QUEUE_CONFIG.SLUG_GENERATION_ATTEMPTS;
    attempt++
  ) {
    try {
      const queue = await Queue.create({
        businessId,

        name: input.name,

        slug: createQueueSlug(input.name),

        description: input.description ?? null,

        serviceIds: input.serviceIds,

        ticketPrefix: input.ticketPrefix,

        maxCapacity: input.maxCapacity,

        status: QueueStatus.CLOSED,

        nextTicketNumber: 1,

        activeTicketCount: 0,

        isActive: true,
      });

      const response = await serializeQueue(queue);
      publishQueueChanged({ businessId: response.businessId, queueId: response.id, action: "queue.created" });
      return response;
    } catch (error) {
      if (
        error instanceof mongoose.mongo.MongoServerError &&
        error.code === 11000 &&
        error.keyPattern?.slug
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new ApiError(503, QUEUE_MESSAGES.SLUG_GENERATION_FAILED);
};

// ========================================
// Retrieve queues
// ========================================

export const getQueues = async (
  ownerId: string,
  query: QueueListQuery,
): Promise<QueueListResponse> => {
  const businessId = await getOwnedBusinessId(ownerId);

  const filter: QueryFilter<IQueue> = {
    businessId,
  };

  if (query.archive === "active") {
    filter.isActive = true;
  }

  if (query.archive === "archived") {
    filter.isActive = false;
  }

  if (query.status !== "all") {
    filter.status = query.status as QueueStatus;
  }

  if (query.search) {
    const searchPattern = new RegExp(escapeRegex(query.search), "i");

    filter.$or = [
      {
        name: searchPattern,
      },
      {
        description: searchPattern,
      },
      {
        ticketPrefix: searchPattern,
      },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  const sortDirection = query.sortOrder === "asc" ? 1 : -1;

  const [queues, totalItems, total, open, paused, closed, archived] =
    await Promise.all([
      Queue.find(filter)
        .sort({
          [query.sortBy]: sortDirection,
          _id: sortDirection,
        })
        .collation({
          locale: "en",
          strength: 2,
        })
        .skip(skip)
        .limit(query.limit),

      Queue.countDocuments(filter),

      Queue.countDocuments({
        businessId,
        isActive: true,
      }),

      Queue.countDocuments({
        businessId,
        isActive: true,
        status: QueueStatus.OPEN,
      }),

      Queue.countDocuments({
        businessId,
        isActive: true,
        status: QueueStatus.PAUSED,
      }),

      Queue.countDocuments({
        businessId,
        isActive: true,
        status: QueueStatus.CLOSED,
      }),

      Queue.countDocuments({
        businessId,
        isActive: false,
      }),
    ]);

  const serviceIds = [
    ...new Set(
      queues.flatMap((queue) =>
        (queue.serviceIds ?? []).map((id) => id.toString()),
      ),
    ),
  ].map((id) => new Types.ObjectId(id));

  const serviceMap = await getServiceSummaryMap(businessId, serviceIds);

  const totalPages = Math.ceil(totalItems / query.limit);

  return {
    queues: queues.map((queue) => toPublicQueue(queue, serviceMap)),

    pagination: {
      page: query.page,

      limit: query.limit,

      totalItems,

      totalPages,

      hasNextPage: query.page < totalPages,

      hasPreviousPage: query.page > 1,
    },

    summary: {
      total,
      open,
      paused,
      closed,
      archived,
    },
  };
};

// ========================================
// Retrieve single queue
// ========================================

export const getQueueById = async (
  ownerId: string,
  queueId: string,
): Promise<PublicQueue> => {
  const businessId = await getOwnedBusinessId(ownerId);

  const queue = await findOwnedQueue(businessId, queueId);

  return serializeQueue(queue);
};

// ========================================
// Update queue
// ========================================

export const updateQueue = async (
  ownerId: string,
  queueId: string,
  input: UpdateQueueInput,
): Promise<PublicQueue> => {
  const businessId = await getOwnedBusinessId(ownerId);

  const queue = await findOwnedQueue(businessId, queueId);

  ensureQueueIsActive(queue);

  const filter: QueryFilter<IQueue> = {
    _id: queue._id,

    businessId,

    isActive: true,

    updatedAt: queue.updatedAt,

    executionRevision: queue.executionRevision,
  };

  const updates: Record<string, unknown> = {};

  // ----------------------------------------
  // Queue name
  // ----------------------------------------

  if (input.name !== undefined && input.name !== queue.name) {
    updates.name = input.name;
  }

  // ----------------------------------------
  // Description
  // ----------------------------------------

  if (
    input.description !== undefined &&
    input.description !== (queue.description ?? null)
  ) {
    updates.description = input.description;
  }

  // ----------------------------------------
  // Assigned services
  // ----------------------------------------

  if (input.serviceIds !== undefined) {
    await validateAssignedServices(businessId, input.serviceIds);

    const currentServiceIds = queue.serviceIds.map((id) => id.toString());

    const hasChanged =
      currentServiceIds.length !== input.serviceIds.length ||
      currentServiceIds.some((id, index) => id !== input.serviceIds![index]);

    if (hasChanged) {
      updates.serviceIds = input.serviceIds.map((id) => new Types.ObjectId(id));
    }
  }

  // ----------------------------------------
  // Ticket prefix
  // ----------------------------------------

  if (
    input.ticketPrefix !== undefined &&
    input.ticketPrefix !== queue.ticketPrefix
  ) {
    if (queue.nextTicketNumber > 1) {
      throw new ApiError(
        409,

        QUEUE_MESSAGES.PREFIX_LOCKED,

        [],

        QUEUE_ERROR_CODES.PREFIX_LOCKED,
      );
    }

    filter.nextTicketNumber = 1;

    updates.ticketPrefix = input.ticketPrefix;
  }

  // ----------------------------------------
  // Maximum capacity
  // ----------------------------------------

  if (
    input.maxCapacity !== undefined &&
    input.maxCapacity !== queue.maxCapacity
  ) {
    if (input.maxCapacity !== null) {
      if (input.maxCapacity < queue.activeTicketCount) {
        throw new ApiError(
          409,

          QUEUE_MESSAGES.CAPACITY_TOO_LOW,

          [],

          QUEUE_ERROR_CODES.CAPACITY_TOO_LOW,
        );
      }

      filter.activeTicketCount = {
        $lte: input.maxCapacity,
      };
    }

    updates.maxCapacity = input.maxCapacity;
  }

  // ----------------------------------------
  // Avoid unnecessary mutations
  // ----------------------------------------

  if (Object.keys(updates).length === 0) {
    return serializeQueue(queue);
  }

  // ----------------------------------------
  // Atomically update configuration
  // ----------------------------------------

  const updatedQueue = await Queue.findOneAndUpdate(
    filter,

    {
      $set: updates,

      $inc: {
        executionRevision: 1,
      },
    },

    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  if (!updatedQueue) {
    return throwUpdateConflict();
  }

  const response = await serializeQueue(updatedQueue);
  publishQueueChanged({ businessId: response.businessId, queueId: response.id, action: "queue.updated" });
  return response;
};

// ========================================
// Update queue status
// ========================================

export const updateQueueStatus = async (
  ownerId: string,
  queueId: string,
  status: QueueStatus,
): Promise<PublicQueue> => {
  const businessId = await getOwnedBusinessId(ownerId);

  const queue = await findOwnedQueue(businessId, queueId);

  ensureQueueIsActive(queue);

  // ----------------------------------------
  // Validate assigned services
  // ----------------------------------------

  if (status === QueueStatus.OPEN) {
    await ensureQueueHasActiveServices(queue);
  }

  // ----------------------------------------
  // Idempotent response
  // ----------------------------------------

  if (queue.status === status) {
    return serializeQueue(queue);
  }

  // ----------------------------------------
  // Optimistic concurrency filter
  // ----------------------------------------

  const filter: QueryFilter<IQueue> = {
    _id: queue._id,

    businessId,

    isActive: true,

    status: queue.status,

    updatedAt: queue.updatedAt,

    executionRevision: queue.executionRevision,
  };

  // ----------------------------------------
  // Prevent closing an occupied queue
  // ----------------------------------------

  if (status === QueueStatus.CLOSED) {
    if (queue.activeTicketCount > 0) {
      throw new ApiError(
        409,

        QUEUE_MESSAGES.ACTIVE_TICKETS,

        [],

        QUEUE_ERROR_CODES.ACTIVE_TICKETS,
      );
    }

    filter.activeTicketCount = 0;
  }

  // ----------------------------------------
  // Prevent invalid pause transition
  // ----------------------------------------

  if (status === QueueStatus.PAUSED && queue.status === QueueStatus.CLOSED) {
    throw new ApiError(409, "Open this queue before pausing it.");
  }

  // ----------------------------------------
  // Update queue status and revision
  // ----------------------------------------

  const updatedQueue = await Queue.findOneAndUpdate(
    filter,

    {
      $set: {
        status,
      },

      $inc: {
        executionRevision: 1,
      },
    },

    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  if (!updatedQueue) {
    return throwUpdateConflict();
  }

  const response = await serializeQueue(updatedQueue);
  publishQueueChanged({
    businessId: response.businessId,
    queueId: response.id,
    action: status === QueueStatus.OPEN ? "queue.opened" : status === QueueStatus.PAUSED ? "queue.paused" : "queue.closed",
  });
  const notificationEvent = status === QueueStatus.PAUSED ? "queue.paused" : status === QueueStatus.OPEN ? "queue.resumed" : "queue.closed";
  await recordNotificationEvent({ eventType: notificationEvent, businessId, queueId: updatedQueue._id, actorType: "business" }).catch((error) => console.error("Queue notification outbox write failed", error));
  return response;
};

// ========================================
// Archive or restore queue
// ========================================

export const updateQueueArchiveStatus = async (
  ownerId: string,
  queueId: string,
  isArchived: boolean,
): Promise<PublicQueue> => {
  const businessId = await getOwnedBusinessId(ownerId);

  const queue = await findOwnedQueue(businessId, queueId);

  const nextIsActive = !isArchived;

  // ----------------------------------------
  // Idempotent response
  // ----------------------------------------

  if (queue.isActive === nextIsActive) {
    return serializeQueue(queue);
  }

  // ----------------------------------------
  // Archive restrictions
  // ----------------------------------------

  if (isArchived) {
    if (queue.status !== QueueStatus.CLOSED) {
      throw new ApiError(
        409,

        QUEUE_MESSAGES.CLOSE_BEFORE_ARCHIVING,
      );
    }

    if (queue.activeTicketCount > 0) {
      throw new ApiError(
        409,

        QUEUE_MESSAGES.ACTIVE_TICKETS,

        [],

        QUEUE_ERROR_CODES.ACTIVE_TICKETS,
      );
    }
  }

  // ----------------------------------------
  // Atomically archive or restore
  // ----------------------------------------

  const updatedQueue = await Queue.findOneAndUpdate(
    {
      _id: queue._id,

      businessId,

      isActive: queue.isActive,

      updatedAt: queue.updatedAt,

      executionRevision: queue.executionRevision,

      ...(isArchived
        ? {
            status: QueueStatus.CLOSED,

            activeTicketCount: 0,
          }
        : {}),
    },

    {
      $set: {
        isActive: nextIsActive,

        status: QueueStatus.CLOSED,
      },

      $inc: {
        executionRevision: 1,
      },
    },

    {
      returnDocument: "after",

      runValidators: true,
    },
  );

  if (!updatedQueue) {
    return throwUpdateConflict();
  }

  const response = await serializeQueue(updatedQueue);
  publishQueueChanged({ businessId: response.businessId, queueId: response.id, action: isArchived ? "queue.archived" : "queue.restored" });
  if (isArchived) await recordNotificationEvent({ eventType: "queue.archived", businessId, queueId: updatedQueue._id, actorType: "business" }).catch((error) => console.error("Queue notification outbox write failed", error));
  return response;
};
