
import { Router } from "express";

import {
  register,
  login,
  refresh,
  logout,
  me,
  realtimeToken,
  logoutAll,
} from "./auth.controller";

import {
  registerSchema,
  loginSchema,
} from "./auth.validation";

import {
  validateBody,
} from "../../middleware/validate.middleware";

import {
  authenticate,
} from "../../middleware/auth.middleware";

import {
  authRateLimiter,
  registerRateLimiter,
  loginRateLimiter,
  refreshRateLimiter,
} from "../../middleware/rate-limit.middleware";

import {
  asyncHandler,
} from "../../utils/async-handler";

import passwordResetRoutes from "../password-reset/password-reset.routes";

import emailVerificationRoutes from "../email-verification/email-verification.routes";

const router = Router();

// General authentication rate limiter.

router.use(authRateLimiter);

// ========================================
// REGISTRATION
// ========================================

router.post(
  "/register",

  registerRateLimiter,

  validateBody(registerSchema),

  asyncHandler(register)
);

// ========================================
// LOGIN
// ========================================

router.post(
  "/login",

  loginRateLimiter,

  validateBody(loginSchema),

  asyncHandler(login)
);

// ========================================
// REFRESH TOKENS
// ========================================

router.post(
  "/refresh",

  refreshRateLimiter,

  asyncHandler(refresh)
);

// ========================================
// LOGOUT
// ========================================

router.post(
  "/logout",

  asyncHandler(logout)
);

// ========================================
// CURRENT USER
// ========================================

router.get(
  "/me",

  authenticate,

  asyncHandler(me)
);

router.get(
  "/realtime-token",

  authenticate,

  asyncHandler(realtimeToken)
);

// ========================================
// LOGOUT ALL DEVICES
// ========================================

router.post(
  "/logout-all",

  authenticate,

  asyncHandler(logoutAll)
);

// ========================================
// PASSWORD RECOVERY
// ========================================

router.use("/", passwordResetRoutes);

// ========================================
// EMAIL VERIFICATION
// ========================================

router.use("/", emailVerificationRoutes);

export default router;
