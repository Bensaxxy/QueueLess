import { z } from "zod";

import { QUEUE_CONFIG } from "../constants/queue.constants";

export const queueSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(
        QUEUE_CONFIG.MIN_NAME_LENGTH,
        "Queue name must contain at least 2 characters.",
      )
      .max(
        QUEUE_CONFIG.MAX_NAME_LENGTH,
        "Queue name must not exceed 100 characters.",
      ),

    description: z
      .string()
      .trim()
      .max(
        QUEUE_CONFIG.MAX_DESCRIPTION_LENGTH,
        "Description must not exceed 500 characters.",
      ),

    serviceIds: z
      .array(z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid service."))
      .min(1, "Select at least one service.")
      .max(
        QUEUE_CONFIG.MAX_ASSIGNED_SERVICES,
        "You can select up to 50 services.",
      )
      .refine(
        (values) => new Set(values).size === values.length,
        "Duplicate services are not allowed.",
      ),

    ticketPrefix: z
      .string()
      .trim()
      .regex(/^[A-Z]{1,5}$/, "Enter 1 to 5 uppercase letters."),

    unlimitedCapacity: z.boolean(),

    maxCapacity: z.number(),
  })
  .superRefine((values, context) => {
    if (!values.unlimitedCapacity) {
      if (
        !Number.isInteger(values.maxCapacity) ||
        values.maxCapacity < QUEUE_CONFIG.MIN_CAPACITY ||
        values.maxCapacity > QUEUE_CONFIG.MAX_CAPACITY
      ) {
        context.addIssue({
          code: "custom",
          path: ["maxCapacity"],
          message: "Enter a whole number between 1 and 1,000.",
        });
      }
    }
  });

export type QueueFormValues = z.infer<typeof queueSchema>;
