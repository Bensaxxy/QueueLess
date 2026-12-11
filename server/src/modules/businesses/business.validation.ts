import { z } from "zod";

import {
  BUSINESS_CATEGORIES,
  BUSINESS_CONFIG,
  BUSINESS_MESSAGES,
} from "./business.constants";

// ========================================
// REUSABLE FIELD SCHEMAS
// ========================================

const businessNameSchema = z
  .string()

  .trim()

  .min(
    BUSINESS_CONFIG.MIN_NAME_LENGTH,

    "Business name must contain at least 2 characters.",
  )

  .max(
    BUSINESS_CONFIG.MAX_NAME_LENGTH,

    "Business name cannot exceed 100 characters.",
  );

const categorySchema = z.enum(BUSINESS_CATEGORIES);

const descriptionSchema = z
  .string()

  .trim()

  .max(
    BUSINESS_CONFIG.MAX_DESCRIPTION_LENGTH,

    "Description cannot exceed 500 characters.",
  )

  .nullable()

  .optional();

const emailSchema = z
  .string()

  .trim()

  .toLowerCase()

  .max(254)

  .email("Please enter a valid email address.")

  .nullable()

  .optional();

const phoneSchema = z
  .string()

  .trim()

  .min(
    5,

    "Please enter a valid phone number.",
  )

  .max(
    BUSINESS_CONFIG.MAX_PHONE_LENGTH,

    "Phone number is too long.",
  )

  .regex(
    /^\+?[0-9\s().-]+$/,

    "Please enter a valid phone number.",
  )

  .refine(
    (value) => value.replace(/\D/g, "").length >= 5,

    "Please enter a valid phone number.",
  )

  .nullable()

  .optional();

const addressSchema = z
  .string()

  .trim()

  .max(
    BUSINESS_CONFIG.MAX_ADDRESS_LENGTH,

    "Address cannot exceed 300 characters.",
  )

  .nullable()

  .optional();

const timezoneSchema = z
  .string()

  .trim()

  .min(1, "Timezone is required.")

  .max(100)

  .refine(
    (timezone) => {
      try {
        new Intl.DateTimeFormat(
          "en-US",

          {
            timeZone: timezone,
          },
        );

        return true;
      } catch {
        return false;
      }
    },

    BUSINESS_MESSAGES.INVALID_TIMEZONE,
  );

// ========================================
// CREATE BUSINESS
// ========================================

export const createBusinessSchema = z
  .object({
    name: businessNameSchema,

    category: categorySchema,

    description: descriptionSchema,

    email: emailSchema,

    phone: phoneSchema,

    address: addressSchema,

    timezone: timezoneSchema.default(BUSINESS_CONFIG.DEFAULT_TIMEZONE),
  })

  .strict();

// ========================================
// UPDATE BUSINESS
// ========================================

export const updateBusinessSchema = z
  .object({
    name: businessNameSchema.optional(),

    category: categorySchema.optional(),

    description: descriptionSchema,

    email: emailSchema,

    phone: phoneSchema,

    address: addressSchema,

    timezone: timezoneSchema.optional(),
  })

  .strict()

  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),

    {
      message: "Provide at least one field to update.",
    },
  );

// ========================================
// INFERRED TYPES
// ========================================

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;

export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;
