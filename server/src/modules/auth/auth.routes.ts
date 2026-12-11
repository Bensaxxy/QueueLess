import { Router } from "express";

import { register, login, refresh, logout } from "./auth.controller";

import { registerSchema, loginSchema } from "./auth.validation";

import { validateBody } from "../../middleware/validate.middleware";

import {
  registerRateLimiter,
  loginRateLimiter,
  refreshRateLimiter,
  authRateLimiter,
} from "../../middleware/rate-limit.middleware";

import { validateOrigin } from "../../middleware/origin.middleware";

import { asyncHandler } from "../../utils/async-handler";

const router = Router();

router.use(authRateLimiter);

router.use(validateOrigin);

// ========================================
// REGISTER
// ========================================

router.post(
  "/register",

  registerRateLimiter,

  validateBody(registerSchema),

  asyncHandler(register),
);

// ========================================
// LOGIN
// ========================================

router.post(
  "/login",

  loginRateLimiter,

  validateBody(loginSchema),

  asyncHandler(login),
);

// ========================================
// REFRESH TOKENS
// ========================================

router.post(
  "/refresh",

  refreshRateLimiter,

  asyncHandler(refresh),
);

// ========================================
// LOGOUT
// ========================================

router.post(
  "/logout",

  asyncHandler(logout),
);

export default router;
