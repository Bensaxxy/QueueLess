
import { z } from "zod";

import {
  SERVICE_CONFIG,
} from "../constants/service.constants";

export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .transform((value) =>
      value.replace(/\s+/g, " ")
    )
    .pipe(
      z
        .string()
        .min(
          SERVICE_CONFIG.MIN_NAME_LENGTH,
          "Service name must contain at least 2 characters."
        )
        .max(
          SERVICE_CONFIG.MAX_NAME_LENGTH,
          "Service name cannot exceed 100 characters."
        )
    ),

  description: z
    .string()
    .trim()
    .max(
      SERVICE_CONFIG.MAX_DESCRIPTION_LENGTH,
      "Description cannot exceed 500 characters."
    ),

  estimatedDuration: z
    .number()
    .int(
      "Estimated duration must be a whole number."
    )
    .min(
      SERVICE_CONFIG.MIN_DURATION,
      "Duration must be at least 1 minute."
    )
    .max(
      SERVICE_CONFIG.MAX_DURATION,
      "Duration cannot exceed 1440 minutes."
    ),

  isActive: z.boolean(),
});

export type ServiceFormValues =
  z.infer<typeof serviceSchema>;
