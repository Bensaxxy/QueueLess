import { z } from "zod";

import { EMAIL_VERIFICATION_CONFIG } from "./email-verification.constants";

export const verifyEmailSchema = z
  .object({
    token: z
      .string()
      .length(
        EMAIL_VERIFICATION_CONFIG.TOKEN_LENGTH,
        "Invalid email verification token",
      )
      .regex(/^[a-f0-9]{64}$/, "Invalid email verification token"),
  })
  .strict();

export const resendVerificationSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254)
      .email("Enter a valid email address"),
  })
  .strict();

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
