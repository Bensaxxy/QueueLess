import { z } from "zod";

import { TICKET_CONFIG } from "./ticket.constants";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid service ID.")
  .transform((value) => value.toLowerCase());

export const joinQueueSchema = z.strictObject({
  customerName: z
    .string()
    .trim()
    .min(TICKET_CONFIG.CUSTOMER_NAME_MIN_LENGTH, "Please enter your name.")
    .max(TICKET_CONFIG.CUSTOMER_NAME_MAX_LENGTH, "Customer name is too long."),

  customerEmail: z
    .string()
    .trim()
    .max(TICKET_CONFIG.CUSTOMER_EMAIL_MAX_LENGTH)
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase())
    .optional(),

  emailNotifications: z.boolean().default(false),

  customerPhone: z
    .string()
    .trim()
    .max(TICKET_CONFIG.CUSTOMER_PHONE_MAX_LENGTH)
    .regex(/^\+?[0-9][0-9 ()-]{5,29}$/, "Please enter a valid phone number.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");

      return digits.length >= 7 && digits.length <= 15;
    }, "Phone number must contain 7 to 15 digits.")
    .optional(),

  serviceId: objectIdSchema,

  requestId: z
    .string()
    .uuid("Invalid request identifier.")
    .transform((value) => value.toLowerCase()),
});

export const ticketAccessTokenSchema = z
  .string()
  .length(TICKET_CONFIG.ACCESS_TOKEN_LENGTH)
  .regex(/^[a-f0-9]{64}$/, "Invalid ticket access token.");

export type JoinQueueInput = z.infer<typeof joinQueueSchema>;
