import { Router } from "express";

import { register, login } from "./auth.controller";

import { registerSchema, loginSchema } from "./auth.validation";

import { validateBody } from "../../middleware/validate.middleware";

import {
  registerRateLimiter,
  loginRateLimiter,
  authRateLimiter,
} from "../../middleware/rate-limit.middleware";

import { validateOrigin } from "../../middleware/origin.middleware";

import { asyncHandler } from "../../utils/async-handler";

const router = Router();

router.use(authRateLimiter);

router.use(validateOrigin);

// ========================================
// PUBLIC AUTHENTICATION ROUTES
// ========================================

router.post(
  "/register",

  registerRateLimiter,

  validateBody(registerSchema),

  asyncHandler(register),
);

router.post(
  "/login",

  loginRateLimiter,

  validateBody(loginSchema),

  asyncHandler(login),
);

export default router;
