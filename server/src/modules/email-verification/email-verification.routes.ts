import { Router } from "express";

import {
  resendVerificationEmail,
  verifyEmail,
} from "./email-verification.controller";

import {
  verifyEmailSchema,
  resendVerificationSchema,
} from "./email-verification.validation";

import { validateBody } from "../../middleware/validate.middleware";

import {
  resendVerificationRateLimiter,
  verifyEmailRateLimiter,
} from "../../middleware/rate-limit.middleware";

import { asyncHandler } from "../../utils/async-handler";

const router = Router();

// ========================================
// PUBLIC RESEND VERIFICATION EMAIL
// ========================================

router.post(
  "/resend-verification",

  resendVerificationRateLimiter,

  validateBody(resendVerificationSchema),

  asyncHandler(resendVerificationEmail),
);

// ========================================
// PUBLIC EMAIL VERIFICATION
// ========================================

router.post(
  "/verify-email",

  verifyEmailRateLimiter,

  validateBody(verifyEmailSchema),

  asyncHandler(verifyEmail),
);

export default router;
