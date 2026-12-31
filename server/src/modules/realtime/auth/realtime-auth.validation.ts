import {
  z,
} from "zod";

import {
  REALTIME_AUTH_CONFIG,
} from "./realtime-auth.constants";

const objectIdSchema = z
  .string()
  .regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid resource identifier.",
  )
  .transform((value) =>
    value.toLowerCase(),
  );

const businessCredentialsSchema =
  z.object({
    type: z.literal("business"),

    accessToken: z
      .string()
      .min(1)
      .max(
        REALTIME_AUTH_CONFIG
          .MAX_ACCESS_TOKEN_LENGTH,
      ),

    businessId: objectIdSchema.optional(),
  }).strict();

const customerCredentialsSchema =
  z.object({
    type: z.literal("customer"),

    ticketId: objectIdSchema,

    accessToken: z
      .string()
      .min(1)
      .max(
        REALTIME_AUTH_CONFIG
          .MAX_TICKET_TOKEN_LENGTH,
      ),
  }).strict();

export const realtimeCredentialsSchema =
  z.discriminatedUnion(
    "type",

    [
      businessCredentialsSchema,

      customerCredentialsSchema,
    ],
  );

export const parseRealtimeCredentials = (
  input: unknown,
) => {
  return realtimeCredentialsSchema.safeParse(
    input,
  );
};
