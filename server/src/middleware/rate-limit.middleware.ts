
import { rateLimit } from "express-rate-limit";

import type {
  Request,
  Response,
} from "express";

const createRateLimiter = (
  windowMs: number,

  limit: number,

  message: string,

  skipSuccessfulRequests = false
) => {
  return rateLimit({
    windowMs,

    limit,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    skipSuccessfulRequests,

    handler: (
      _req: Request,

      res: Response
    ) => {
      res.status(429).json({
        success: false,

        statusCode: 429,

        message,

        errors: [],
      });
    },
  });
};

// ========================================
// GENERAL AUTHENTICATION
// ========================================

export const authRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    100,

    "Too many authentication requests. Please try again later."
  );

// ========================================
// REGISTRATION
// ========================================

export const registerRateLimiter =
  createRateLimiter(
    60 * 60 * 1000,

    10,

    "Too many registration attempts. Please try again later."
  );

// ========================================
// LOGIN
// ========================================

export const loginRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    10,

    "Too many login attempts. Please try again later.",

    true
  );

// ========================================
// REFRESH TOKEN
// ========================================

export const refreshRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    30,

    "Too many token refresh requests. Please try again later."
  );

// ========================================
// FORGOT PASSWORD
// ========================================

export const forgotPasswordRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    5,

    "Too many password reset requests. Please try again in 15 minutes."
  );

// ========================================
// RESET PASSWORD
// ========================================

export const resetPasswordRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    10,

    "Too many password reset attempts. Please try again later."
  );

// ========================================
// RESEND VERIFICATION EMAIL
// ========================================

export const resendVerificationRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    5,

    "Too many verification email requests. Please try again later."
  );

// ========================================
// VERIFY EMAIL
// ========================================

export const verifyEmailRateLimiter =
  createRateLimiter(
    15 * 60 * 1000,

    10,

    "Too many email verification attempts. Please try again later."
  );
