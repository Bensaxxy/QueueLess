
import { z } from "zod";

export const customerTicketParamsSchema = z.strictObject({
  ticketId: z
    .string()
    .regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid ticket identifier."
    )
    .transform((value) => value.toLowerCase()),
});

export type CustomerTicketParams = z.infer<
  typeof customerTicketParamsSchema
>;
