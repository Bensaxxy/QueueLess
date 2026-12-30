import { z } from "zod";

export const queueManagementRoomRequestSchema = z
  .object({
    scope: z.literal("queue_management"),
    queueId: z.string().regex(/^[a-f\d]{24}$/i).transform((id) => id.toLowerCase()),
  })
  .strict();
