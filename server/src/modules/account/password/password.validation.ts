import { z } from "zod";

import { PASSWORD_CONFIG, PASSWORD_MESSAGES } from "./password.constants";

const validatePasswordBytes = (value: string): boolean => {
  return Buffer.byteLength(value, "utf8") <= PASSWORD_CONFIG.MAX_BYTES;
};

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Please enter your current password.")
      .refine(
        validatePasswordBytes,
        "Password exceeds the maximum supported length.",
      ),

    newPassword: z
      .string()
      .min(
        PASSWORD_CONFIG.MIN_LENGTH,
        "Password must contain at least 8 characters.",
      )
      .refine(validatePasswordBytes, "Password must not exceed 72 bytes."),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password.")
      .refine(validatePasswordBytes, "Password must not exceed 72 bytes."),
  })
  .strict()
  .superRefine((values, context) => {
    if (values.newPassword !== values.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: PASSWORD_MESSAGES.PASSWORD_MISMATCH,
      });
    }

    if (values.currentPassword === values.newPassword) {
      context.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: PASSWORD_MESSAGES.PASSWORD_REUSED,
      });
    }
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
