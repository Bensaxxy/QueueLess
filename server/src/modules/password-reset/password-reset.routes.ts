import { Router } from "express";

import { forgotPassword, resetPassword } from "./password-reset.controller";

import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./password-reset.validation";

import { validateBody } from "../../middleware/validate.middleware";

import {
  forgotPasswordRateLimiter,
  resetPasswordRateLimiter,
} from "../../middleware/rate-limit.middleware";

import { asyncHandler } from "../../utils/async-handler";

const router = Router();

// ========================================
// REQUEST PASSWORD RESET
// ========================================

router.post(
  "/forgot-password",

  forgotPasswordRateLimiter,

  validateBody(forgotPasswordSchema),

  asyncHandler(forgotPassword),
);

// ========================================
// RESET PASSWORD
// ========================================

router.post(
  "/reset-password",

  resetPasswordRateLimiter,

  validateBody(resetPasswordSchema),

  asyncHandler(resetPassword),
);

export default router;
