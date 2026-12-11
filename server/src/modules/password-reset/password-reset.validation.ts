import { z } from "zod";

import { PASSWORD_RESET_CONFIG } from "./password-reset.constants";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .email("Please enter a valid email address");

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,

    {
      message: "Password must not exceed 72 UTF-8 bytes",
    },
  );

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .length(
        PASSWORD_RESET_CONFIG.TOKEN_LENGTH,
        "Invalid password reset token",
      )
      .regex(/^[a-f0-9]{64}$/, "Invalid password reset token"),

    password: passwordSchema,

    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .strict()
  .refine(
    (data) => data.password === data.confirmPassword,

    {
      message: "Passwords do not match",

      path: ["confirmPassword"],
    },
  );

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
