
import { z } from "zod";

import {
  BUSINESS_CATEGORIES,
} from "../types/settings.types";

import {
  SETTINGS_CONFIG,
} from "../constants/settings.constants";

const isValidTimezone = (
  timezone: string
): boolean => {
  try {
    new Intl.DateTimeFormat("en", {
      timeZone: timezone,
    }).format();

    return true;
  } catch {
    return false;
  }
};

export const businessSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      SETTINGS_CONFIG.MIN_NAME_LENGTH,
      "Business name must contain at least 2 characters."
    )
    .max(
      SETTINGS_CONFIG.MAX_NAME_LENGTH,
      "Business name cannot exceed 100 characters."
    ),

  category: z.enum(BUSINESS_CATEGORIES),

  description: z
    .string()
    .trim()
    .max(
      SETTINGS_CONFIG.MAX_DESCRIPTION_LENGTH,
      "Description cannot exceed 500 characters."
    ),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(
      SETTINGS_CONFIG.MAX_EMAIL_LENGTH,
      "Email address is too long."
    )
    .refine(
      (value) =>
        value === "" ||
        z.email().safeParse(value).success,
      "Please enter a valid email address."
    ),

  phone: z
    .string()
    .trim()
    .max(
      SETTINGS_CONFIG.MAX_PHONE_LENGTH,
      "Phone number cannot exceed 30 characters."
    )
    .refine(
      (value) =>
        value === "" ||
        (
          /^\+?[0-9\s().-]+$/.test(value) &&
          value.replace(/\D/g, "").length >= 5
        ),
      "Please enter a valid phone number."
    ),

  address: z
    .string()
    .trim()
    .max(
      SETTINGS_CONFIG.MAX_ADDRESS_LENGTH,
      "Address cannot exceed 300 characters."
    ),

  timezone: z
    .string()
    .trim()
    .min(1, "Please select a timezone.")
    .max(SETTINGS_CONFIG.MAX_TIMEZONE_LENGTH)
    .refine(
      isValidTimezone,
      "Please select a valid timezone."
    ),
});

export type BusinessSettingsFormValues =
  z.infer<typeof businessSettingsSchema>;
