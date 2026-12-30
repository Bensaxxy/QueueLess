import { z } from "zod";

import {
  REALTIME_EVENT_CONFIG,
  QUEUE_EVENT_ACTIONS,
  TICKET_EVENT_ACTIONS,
  SERVICE_EVENT_ACTIONS,
} from "./realtime-event.constants";

const objectIdSchema = z
  .string()
  .regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid resource identifier.",
  )
  .transform((value) => value.toLowerCase());

const executionRevisionSchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER)
  .optional();

const requestIdSchema = z
  .string()
  .min(1)
  .max(REALTIME_EVENT_CONFIG.MAX_REQUEST_ID_LENGTH)
  .optional();

export const queueEventInputSchema = z
  .object({
    businessId: objectIdSchema,
    queueId: objectIdSchema,
    action: z.enum(QUEUE_EVENT_ACTIONS),
    executionRevision: executionRevisionSchema,
    requestId: requestIdSchema,
  })
  .strict();

export const ticketEventInputSchema = z
  .object({
    businessId: objectIdSchema,
    queueId: objectIdSchema,
    ticketId: objectIdSchema,
    action: z.enum(TICKET_EVENT_ACTIONS),
    executionRevision: executionRevisionSchema,
    requestId: requestIdSchema,
    replayed: z.boolean().optional(),
    alreadyApplied: z.boolean().optional(),
  })
  .strict();

export const serviceEventInputSchema = z
  .object({
    businessId: objectIdSchema,
    serviceId: objectIdSchema,
    action: z.enum(SERVICE_EVENT_ACTIONS),
    requestId: requestIdSchema,
  })
  .strict();