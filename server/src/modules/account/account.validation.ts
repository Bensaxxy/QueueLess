
import { z } from "zod";

import {
  ACCOUNT_CONFIG,
} from "./account.constants";

const nameSchema = (field: string) =>
  z
    .string()
    .trim()
    .min(
      ACCOUNT_CONFIG.MIN_NAME_LENGTH,
      `${field} must contain at least 2 characters.`
    )
    .max(
      ACCOUNT_CONFIG.MAX_NAME_LENGTH,
      `${field} cannot exceed 50 characters.`
    );

export const updateAccountProfileSchema = z
  .object({
    firstName: nameSchema("First name").optional(),

    lastName: nameSchema("Last name").optional(),
  })
  .strict()
  .refine(
    (values) =>
      values.firstName !== undefined ||
      values.lastName !== undefined,
    {
      message:
        "Please provide at least one field to update.",
    }
  );

export type UpdateAccountProfileInput =
  z.infer<typeof updateAccountProfileSchema>;
