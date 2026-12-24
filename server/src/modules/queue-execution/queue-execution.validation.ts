import { z } from "zod";

import { TicketStatus } from "../../types/enums";

import { QUEUE_EXECUTION_CONFIG } from "./queue-execution.constants";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid resource ID.")
  .transform((value) => value.toLowerCase());

export const executionQueueParamsSchema = z
  .object({
    queueId: objectIdSchema,
  })
  .strict();

export const executionTicketParamsSchema = z
  .object({
    queueId: objectIdSchema,

    ticketId: objectIdSchema,
  })
  .strict();

export const executionActionBodySchema = z
  .object({
    requestId: z
      .string()
      .uuid("Invalid execution request identifier.")
      .transform((value) => value.toLowerCase()),

    expectedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  })
  .strict();

export const executionTicketListQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(QUEUE_EXECUTION_CONFIG.MAX_PAGE)
      .default(QUEUE_EXECUTION_CONFIG.DEFAULT_PAGE),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(QUEUE_EXECUTION_CONFIG.MAX_LIMIT)
      .default(QUEUE_EXECUTION_CONFIG.DEFAULT_LIMIT),

    search: z
      .string()
      .trim()
      .max(QUEUE_EXECUTION_CONFIG.MAX_SEARCH_LENGTH)
      .default(""),

    status: z
      .enum([
        "all",
        "active",
        "history",
        TicketStatus.WAITING,
        TicketStatus.CALLED,
        TicketStatus.IN_SERVICE,
        TicketStatus.COMPLETED,
        TicketStatus.SKIPPED,
        TicketStatus.CANCELLED,
      ])
      .default("all"),

    sortBy: z
      .enum(["queueOrder", "joinedAt", "updatedAt", "ticketNumber"])
      .default("queueOrder"),

    sortOrder: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export type ExecutionActionBody = z.infer<typeof executionActionBodySchema>;
