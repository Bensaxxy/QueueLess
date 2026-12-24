import { z } from "zod";

import {
  CUSTOMER_LIST_CONFIG,
  CUSTOMER_TICKET_STATUSES,
  CUSTOMER_SORT_FIELDS,
  CUSTOMER_SORT_ORDERS,
} from "./customers.constants";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid resource ID.");

export const customerListQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(CUSTOMER_LIST_CONFIG.MAX_PAGE)
      .default(CUSTOMER_LIST_CONFIG.DEFAULT_PAGE),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(CUSTOMER_LIST_CONFIG.MAX_LIMIT)
      .default(CUSTOMER_LIST_CONFIG.DEFAULT_LIMIT),

    search: z
      .string()
      .trim()
      .max(CUSTOMER_LIST_CONFIG.MAX_SEARCH_LENGTH)
      .optional()
      .transform((value) => value || undefined),

    queueId: objectIdSchema.optional(),

    serviceId: objectIdSchema.optional(),

    status: z.enum(CUSTOMER_TICKET_STATUSES).optional(),

    sortBy: z
      .enum(CUSTOMER_SORT_FIELDS)
      .default(CUSTOMER_LIST_CONFIG.DEFAULT_SORT_BY),

    sortOrder: z
      .enum(CUSTOMER_SORT_ORDERS)
      .default(CUSTOMER_LIST_CONFIG.DEFAULT_SORT_ORDER),
  })
  .strict();

export type ValidatedCustomerListQuery = z.infer<
  typeof customerListQuerySchema
>;
