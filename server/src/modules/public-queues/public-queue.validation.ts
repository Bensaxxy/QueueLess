
import { z } from "zod";

const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Invalid public queue link."
  );

export const publicQueueParamsSchema =
  z.strictObject({
    businessSlug: slugSchema,
    queueSlug: slugSchema,
  });

export type PublicQueueParams = z.infer<
  typeof publicQueueParamsSchema
>;
