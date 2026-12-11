
import { z } from "zod";

import {
  BUSINESS_CATEGORIES,
  BUSINESS_CONFIG,
} from "../constants/business.constants";

export const businessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      BUSINESS_CONFIG.MIN_NAME_LENGTH,
      "Business name must contain at least 2 characters."
    )
    .max(
      BUSINESS_CONFIG.MAX_NAME_LENGTH,
      "Business name cannot exceed 100 characters."
    ),

  category: z
    .string()
    .refine(
      (value) =>
        BUSINESS_CATEGORIES.some(
          (category) => category === value
        ),
      "Please select a business category."
    ),

  description: z
    .string()
    .trim()
    .max(
      BUSINESS_CONFIG.MAX_DESCRIPTION_LENGTH,
      "Description cannot exceed 500 characters."
    ),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .refine(
      (value) =>
        value === "" ||
        z.string().email().safeParse(value).success,
      "Please enter a valid email address."
    ),

  phone: z
    .string()
    .trim()
    .max(
      BUSINESS_CONFIG.MAX_PHONE_LENGTH,
      "Phone number is too long."
    )
    .refine(
      (value) => {
        if (!value) {
          return true;
        }

        return (
          /^\+?[0-9\s().-]+$/.test(value) &&
          value.replace(/\D/g, "").length >= 5
        );
      },
      "Please enter a valid phone number."
    ),

  address: z
    .string()
    .trim()
    .max(
      BUSINESS_CONFIG.MAX_ADDRESS_LENGTH,
      "Address cannot exceed 300 characters."
    ),

  timezone: z
    .string()
    .trim()
    .min(1, "Please select a timezone.")
    .max(100)
    .refine(
      (value) => {
        try {
          new Intl.DateTimeFormat("en-US", {
            timeZone: value,
          });

          return true;
        } catch {
          return false;
        }
      },
      "Please select a valid timezone."
    ),
});

export type BusinessFormValues =
  z.infer<typeof businessSchema>;
