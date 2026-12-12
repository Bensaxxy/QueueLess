import { z } from "zod";

const validatePasswordBytes = (value: string): boolean => {
  return new TextEncoder().encode(value).length <= 72;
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
      .min(8, "Password must contain at least 8 characters.")
      .refine(validatePasswordBytes, "Password must not exceed 72 bytes."),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password.")
      .refine(validatePasswordBytes, "Password must not exceed 72 bytes."),
  })
  .superRefine((values, context) => {
    if (values.newPassword !== values.confirmPassword) {
      context.addIssue({
        code: "custom",

        path: ["confirmPassword"],

        message: "Passwords do not match.",
      });
    }

    if (values.currentPassword === values.newPassword) {
      context.addIssue({
        code: "custom",

        path: ["newPassword"],

        message: "Choose a password different from your current password.",
      });
    }
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
