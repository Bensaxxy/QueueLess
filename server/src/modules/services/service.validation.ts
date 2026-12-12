
import { z } from "zod";

import {
  SERVICE_CONFIG,
  SERVICE_SORT_FIELDS,
  SERVICE_SORT_ORDERS,
  SERVICE_STATUS_FILTERS,
} from "./service.constants";

const serviceNameSchema = z
  .string()
  .trim()
  .min(
    SERVICE_CONFIG.MIN_NAME_LENGTH,
    "Service name must contain at least 2 characters."
  )
  .max(
    SERVICE_CONFIG.MAX_NAME_LENGTH,
    "Service name cannot exceed 100 characters."
  )
  .transform((value) =>
    value.replace(/\s+/g, " ")
  );

const serviceDescriptionSchema = z
  .string()
  .trim()
  .max(
    SERVICE_CONFIG.MAX_DESCRIPTION_LENGTH,
    "Description cannot exceed 500 characters."
  )
  .transform((value) =>
    value.length > 0 ? value : null
  )
  .nullable();

const serviceDurationSchema = z
  .number()
  .int(
    "Estimated duration must be a whole number."
  )
  .min(
    SERVICE_CONFIG.MIN_DURATION,
    "Estimated duration must be at least 1 minute."
  )
  .max(
    SERVICE_CONFIG.MAX_DURATION,
    "Estimated duration cannot exceed 1440 minutes."
  );

export const createServiceSchema = z
  .object({
    name: serviceNameSchema,

    description:
      serviceDescriptionSchema.optional(),

    estimatedDuration:
      serviceDurationSchema,

    isActive: z.boolean().default(true),
  })
  .strict();

export const updateServiceSchema = z
  .object({
    name: serviceNameSchema.optional(),

    description:
      serviceDescriptionSchema.optional(),

    estimatedDuration:
      serviceDurationSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      Object.keys(data).length > 0,
    {
      message:
        "At least one field must be provided.",
    }
  );

export const updateServiceStatusSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const serviceParamsSchema = z.object({
  serviceId: z
    .string()
    .regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid service ID."
    ),
});

export const listServicesQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(Number.MAX_SAFE_INTEGER)
      .default(
        SERVICE_CONFIG.DEFAULT_PAGE
      ),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(
        SERVICE_CONFIG.MAX_LIMIT
      )
      .default(
        SERVICE_CONFIG.DEFAULT_LIMIT
      ),

    search: z
      .string()
      .trim()
      .max(
        SERVICE_CONFIG.MAX_SEARCH_LENGTH
      )
      .default(""),

    status: z
      .enum(SERVICE_STATUS_FILTERS)
      .default("all"),

    sortBy: z
      .enum(SERVICE_SORT_FIELDS)
      .default("createdAt"),

    sortOrder: z
      .enum(SERVICE_SORT_ORDERS)
      .default("desc"),
  })
  .strict()
  .refine(
    ({ page, limit }) =>
      Number.isSafeInteger(
        (page - 1) * limit
      ),
    {
      message:
        "Pagination offset is too large.",
      path: ["page"],
    }
  );

export type CreateServiceInput =
  z.infer<typeof createServiceSchema>;

export type UpdateServiceInput =
  z.infer<typeof updateServiceSchema>;

export type UpdateServiceStatusInput =
  z.infer<typeof updateServiceStatusSchema>;

export type ListServicesQuery =
  z.infer<typeof listServicesQuerySchema>;
