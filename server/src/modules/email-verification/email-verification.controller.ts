
import type {
  Request,
  Response,
} from "express";

import {
  requestEmailVerification,
  verifyUserEmail,
} from "./email-verification.service";

import {
  EMAIL_VERIFICATION_MESSAGES,
} from "./email-verification.constants";

import type {
  VerifyEmailInput,
} from "./email-verification.validation";

import { ApiError } from "../../utils/api-error";

import { ApiResponse } from "../../utils/api-response";

// ========================================
// RESEND VERIFICATION EMAIL
// ========================================

export const resendVerificationEmail =
  async (
    req: Request,

    res: Response
  ): Promise<void> => {
    res.setHeader(
      "Cache-Control",

      "no-store"
    );

    if (!req.user) {
      throw new ApiError(
        401,

        "Authentication is required"
      );
    }

    const result =
      await requestEmailVerification(
        req.user.userId
      );

    res.status(200).json(
      new ApiResponse(
        200,

        result.message,

        {
          alreadyVerified:
            result.alreadyVerified,
        }
      )
    );
  };

// ========================================
// VERIFY EMAIL
// ========================================

export const verifyEmail = async (
  req: Request,

  res: Response
): Promise<void> => {
  res.setHeader(
    "Cache-Control",

    "no-store"
  );

  const input =
    req.body as VerifyEmailInput;

  await verifyUserEmail(input);

  res.status(200).json(
    new ApiResponse(
      200,

      EMAIL_VERIFICATION_MESSAGES.VERIFIED,

      {
        isEmailVerified: true,
      }
    )
  );
};
