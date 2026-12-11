import type { Request, Response } from "express";

import {
  resendVerificationByEmail,
  verifyUserEmail,
} from "./email-verification.service";

import type {
  VerifyEmailInput,
  ResendVerificationInput,
} from "./email-verification.validation";

import { ApiResponse } from "../../utils/api-response";

// ========================================
// PUBLIC RESEND VERIFICATION EMAIL
// ========================================

export const resendVerificationEmail = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const input = req.body as ResendVerificationInput;

  await resendVerificationByEmail(input);

  // Always return a generic response.

  res.status(200).json(
    new ApiResponse(
      200,

      "If an eligible unverified account exists with this email address, a verification email will be sent.",

      null,
    ),
  );
};

// ========================================
// VERIFY EMAIL ADDRESS
// ========================================

export const verifyEmail = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const input = req.body as VerifyEmailInput;

  await verifyUserEmail(input);

  // Do not issue authentication cookies.
  // The user must sign in separately.

  res.status(200).json(
    new ApiResponse(
      200,

      "Your email address has been verified successfully. You can now sign in.",

      {
        isEmailVerified: true,

        requiresLogin: true,
      },
    ),
  );
};
