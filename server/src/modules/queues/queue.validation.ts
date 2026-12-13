
import { z } from "zod";

import { QueueStatus } from "../../types/enums";

import {
  QUEUE_CONFIG,
  QUEUE_MESSAGES,
  QUEUE_SORT_FIELDS,
  QUEUE_SORT_ORDERS,
  QUEUE_STATUS_FILTERS,
  QUEUE_ARCHIVE_FILTERS,
} from "./queue.constants";

const objectIdSchema = z
  .string()
  .regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid resource identifier."
  )
  .transform((value) => value.toLowerCase());

const queueNameSchema = z
  .string()
  .trim()
  .transform((value) =>
    value.replace(/\s+/g, " ")
  )
  .pipe(
    z
      .string()
      .min(
        QUEUE_CONFIG.MIN_NAME_LENGTH,
        "Queue name must contain at least 2 characters."
      )
      .max(
        QUEUE_CONFIG.MAX_NAME_LENGTH,
        "Queue name must not exceed 100 characters."
      )
  );

const descriptionSchema = z
  .string()
  .trim()
  .max(
    QUEUE_CONFIG.MAX_DESCRIPTION_LENGTH,
    "Description must not exceed 500 characters."
  )
  .transform((value) => value || null)
  .nullable();

const serviceIdsSchema = z
  .array(objectIdSchema)
  .min(1, "Select at least one service.")
  .max(
    QUEUE_CONFIG.MAX_ASSIGNED_SERVICES,
    "Too many services selected."
  )
  .refine(
    (values) =>
      new Set(values).size === values.length,
    "Duplicate services are not allowed."
  );

const ticketPrefixSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    /^[A-Z]{1,5}$/,
    "Ticket prefix must contain 1 to 5 letters."
  );

const maxCapacitySchema = z
  .number()
  .int("Capacity must be a whole number.")
  .min(QUEUE_CONFIG.MIN_CAPACITY)
  .max(QUEUE_CONFIG.MAX_CAPACITY)
  .nullable();

export const createQueueSchema = z
  .object({
    name: queueNameSchema,

    description:
      descriptionSchema.optional(),

    serviceIds: serviceIdsSchema,

    ticketPrefix:
      ticketPrefixSchema.default(
        QUEUE_CONFIG.DEFAULT_TICKET_PREFIX
      ),

    maxCapacity:
      maxCapacitySchema.default(null),
  })
  .strict();

export const updateQueueSchema = z
  .object({
    name: queueNameSchema.optional(),

    description:
      descriptionSchema.optional(),

    serviceIds:
      serviceIdsSchema.optional(),

    ticketPrefix:
      ticketPrefixSchema.optional(),

    maxCapacity:
      maxCapacitySchema.optional(),
  })
  .strict()
  .refine(
    (values) =>
      Object.values(values).some(
        (value) => value !== undefined
      ),
    "Provide at least one field to update."
  );

export const updateQueueStatusSchema = z
  .object({
    status: z.enum([
      QueueStatus.OPEN,
      QueueStatus.PAUSED,
      QueueStatus.CLOSED,
    ]),
  })
  .strict();

export const updateQueueArchiveSchema = z
  .object({
    isArchived: z.boolean(),
  })
  .strict();

export const queueParamsSchema = z
  .object({
    queueId: z
      .string()
      .regex(
        /^[a-fA-F0-9]{24}$/,
        QUEUE_MESSAGES.INVALID_ID
      ),
  })
  .strict();

export const queueListQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(100000)
      .default(QUEUE_CONFIG.DEFAULT_PAGE),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(QUEUE_CONFIG.MAX_LIMIT)
      .default(QUEUE_CONFIG.DEFAULT_LIMIT),

    search: z
      .string()
      .trim()
      .max(QUEUE_CONFIG.MAX_SEARCH_LENGTH)
      .default(""),

    status: z
      .enum(QUEUE_STATUS_FILTERS)
      .default("all"),

    archive: z
      .enum(QUEUE_ARCHIVE_FILTERS)
      .default("active"),

    sortBy: z
      .enum(QUEUE_SORT_FIELDS)
      .default("createdAt"),

    sortOrder: z
      .enum(QUEUE_SORT_ORDERS)
      .default("desc"),
  })
  .strict();

export type CreateQueueInput =
  z.infer<typeof createQueueSchema>;

export type UpdateQueueInput =
  z.infer<typeof updateQueueSchema>;

export type UpdateQueueStatusInput =
  z.infer<typeof updateQueueStatusSchema>;

export type UpdateQueueArchiveInput =
  z.infer<typeof updateQueueArchiveSchema>;

export type QueueListQuery =
  z.infer<typeof queueListQuerySchema>;
