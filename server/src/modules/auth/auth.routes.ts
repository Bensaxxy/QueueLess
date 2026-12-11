import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  me,
  logoutAll,
} from "./auth.controller";

import { registerSchema, loginSchema } from "./auth.validation";

import { validateBody } from "../../middleware/validate.middleware";

import {
  registerRateLimiter,
  loginRateLimiter,
  refreshRateLimiter,
  authRateLimiter,
} from "../../middleware/rate-limit.middleware";

import { authenticate } from "../../middleware/auth.middleware";

import { asyncHandler } from "../../utils/async-handler";

const router = Router();

router.use(authRateLimiter);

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

router.post(
  "/refresh",

  refreshRateLimiter,

  asyncHandler(refresh),
);

router.post(
  "/logout",

  asyncHandler(logout),
);

// ========================================
// PROTECTED AUTHENTICATION ROUTES
// ========================================

router.get(
  "/me",

  authenticate,

  asyncHandler(me),
);

router.post(
  "/logout-all",

  authenticate,

  asyncHandler(logoutAll),
);

export default router;
