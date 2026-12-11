
import { Router } from "express";

import {
  resendVerificationEmail,
  verifyEmail,
} from "./email-verification.controller";

import {
  verifyEmailSchema,
} from "./email-verification.validation";

import {
  authenticate,
} from "../../middleware/auth.middleware";

import {
  validateBody,
} from "../../middleware/validate.middleware";

import {
  resendVerificationRateLimiter,
  verifyEmailRateLimiter,
} from "../../middleware/rate-limit.middleware";

import {
  asyncHandler,
} from "../../utils/async-handler";

const router = Router();

// ========================================
// RESEND VERIFICATION EMAIL
// ========================================

router.post(
  "/resend-verification",

  authenticate,

  resendVerificationRateLimiter,

  asyncHandler(resendVerificationEmail)
);

// ========================================
// VERIFY EMAIL
// ========================================

router.post(
  "/verify-email",

  verifyEmailRateLimiter,

  validateBody(verifyEmailSchema),

  asyncHandler(verifyEmail)
);

export default router;
