import { z } from "zod";

import { DateTime, IANAZone } from "luxon";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_DATE_RANGES,
  ANALYTICS_INTERVALS,
  ANALYTICS_SORT_FIELDS,
  ANALYTICS_SORT_ORDERS,
} from "./analytics.constants";

// --------------------------------------------------
// Object ID validation
// --------------------------------------------------

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid resource identifier.")
  .transform((value) => value.toLowerCase());

// --------------------------------------------------
// Timezone validation
// --------------------------------------------------

const timezoneSchema = z
  .string()
  .trim()
  .min(1, "Timezone is required.")
  .max(ANALYTICS_CONFIG.MAX_TIMEZONE_LENGTH)
  .refine((value) => value === "UTC" || IANAZone.isValidZone(value), {
    message: "Provide a valid IANA timezone, such as Africa/Lagos or UTC.",
  });

// --------------------------------------------------
// Calendar date validation
// --------------------------------------------------

const calendarDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use the YYYY-MM-DD format.")
  .refine(
    (value) => {
      const date = DateTime.fromISO(value, {
        zone: "UTC",
      });

      return date.isValid && date.toISODate() === value;
    },
    {
      message: "Invalid calendar date.",
    },
  );

// --------------------------------------------------
// Shared analytics query fields
// --------------------------------------------------

const analyticsBaseShape = {
  range: z
    .enum(ANALYTICS_DATE_RANGES)
    .default(ANALYTICS_CONFIG.DEFAULT_DATE_RANGE),

  timezone: timezoneSchema.default(ANALYTICS_CONFIG.DEFAULT_TIMEZONE),

  startDate: calendarDateSchema.optional(),

  endDate: calendarDateSchema.optional(),

  queueId: objectIdSchema.optional(),

  serviceId: objectIdSchema.optional(),
};

// --------------------------------------------------
// Cross-field date validation
// --------------------------------------------------

interface DateRangeValidationInput {
  range: (typeof ANALYTICS_DATE_RANGES)[number];

  timezone: string;

  startDate?: string;

  endDate?: string;
}

const validateDateRange = (
  data: DateRangeValidationInput,
  ctx: z.RefinementCtx,
): void => {
  if (data.range !== "custom") {
    if (data.startDate !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,

        path: ["startDate"],

        message: "Start date is only supported for a custom date range.",
      });
    }

    if (data.endDate !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,

        path: ["endDate"],

        message: "End date is only supported for a custom date range.",
      });
    }

    return;
  }

  if (!data.startDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,

      path: ["startDate"],

      message: "Start date is required for a custom date range.",
    });
  }

  if (!data.endDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,

      path: ["endDate"],

      message: "End date is required for a custom date range.",
    });
  }

  if (!data.startDate || !data.endDate) {
    return;
  }

  const start = DateTime.fromISO(data.startDate, {
    zone: "UTC",
  }).startOf("day");

  const end = DateTime.fromISO(data.endDate, {
    zone: "UTC",
  }).startOf("day");

  if (!start.isValid || !end.isValid) {
    return;
  }

  if (start.toMillis() > end.toMillis()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,

      path: ["endDate"],

      message: "End date must be on or after the start date.",
    });

    return;
  }

  const calendarDays = end.diff(start, "days").days + 1;

  if (calendarDays > ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,

      path: ["endDate"],

      message: `Date range cannot exceed ${ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS} calendar days.`,
    });
  }

  const today = DateTime.now().setZone(data.timezone).toISODate();

  if (today && data.endDate > today) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,

      path: ["endDate"],

      message: "Analytics end date cannot be in the future.",
    });
  }
};

// --------------------------------------------------
// Overview validation
// --------------------------------------------------

export const analyticsOverviewQuerySchema = z
  .object(analyticsBaseShape)
  .strict()
  .superRefine(validateDateRange);

// --------------------------------------------------
// Trends validation
// --------------------------------------------------

export const analyticsTrendsQuerySchema = z
  .object({
    ...analyticsBaseShape,

    interval: z.enum(ANALYTICS_INTERVALS).default("auto"),
  })
  .strict()
  .superRefine(validateDateRange);

// --------------------------------------------------
// Status distribution validation
// --------------------------------------------------

export const analyticsStatusDistributionQuerySchema =
  analyticsOverviewQuerySchema;

// --------------------------------------------------
// Queue comparison validation
// --------------------------------------------------

export const analyticsQueueComparisonQuerySchema = z
  .object({
    ...analyticsBaseShape,

    sortBy: z.enum(ANALYTICS_SORT_FIELDS).default("completedTickets"),

    sortOrder: z.enum(ANALYTICS_SORT_ORDERS).default("desc"),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(ANALYTICS_CONFIG.MAX_QUEUE_COMPARISON_LIMIT)
      .default(ANALYTICS_CONFIG.DEFAULT_QUEUE_COMPARISON_LIMIT),
  })
  .strict()
  .superRefine(validateDateRange);

// --------------------------------------------------
// Service comparison validation
// --------------------------------------------------

export const analyticsServiceComparisonQuerySchema = z
  .object({
    ...analyticsBaseShape,

    sortBy: z.enum(ANALYTICS_SORT_FIELDS).default("completedTickets"),

    sortOrder: z.enum(ANALYTICS_SORT_ORDERS).default("desc"),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(ANALYTICS_CONFIG.MAX_SERVICE_COMPARISON_LIMIT)
      .default(ANALYTICS_CONFIG.DEFAULT_SERVICE_COMPARISON_LIMIT),
  })
  .strict()
  .superRefine(validateDateRange);

// --------------------------------------------------
// Peak hours validation
// --------------------------------------------------

export const analyticsPeakHoursQuerySchema = analyticsOverviewQuerySchema;

// --------------------------------------------------
// Dashboard validation
// --------------------------------------------------

export const analyticsDashboardQuerySchema = analyticsOverviewQuerySchema;

// --------------------------------------------------
// Inferred validation types
// --------------------------------------------------

export type AnalyticsOverviewQueryInput = z.infer<
  typeof analyticsOverviewQuerySchema
>;

export type AnalyticsTrendsQueryInput = z.infer<
  typeof analyticsTrendsQuerySchema
>;

export type AnalyticsQueueComparisonQueryInput = z.infer<
  typeof analyticsQueueComparisonQuerySchema
>;

export type AnalyticsServiceComparisonQueryInput = z.infer<
  typeof analyticsServiceComparisonQuerySchema
>;
