import { rateLimit } from "express-rate-limit";

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,

  limit: 10,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  handler: (_req, res) => {
    res.status(429).json({
      success: false,

      statusCode: 429,

      message: "Too many registration attempts. Please try again later.",

      errors: [],
    });
  },
});

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  skipSuccessfulRequests: true,

  handler: (_req, res) => {
    res.status(429).json({
      success: false,

      statusCode: 429,

      message: "Too many login attempts. Please try again later.",

      errors: [],
    });
  },
});

export const refreshRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 30,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  handler: (_req, res) => {
    res.status(429).json({
      success: false,

      statusCode: 429,

      message: "Too many token refresh requests. Please try again later.",

      errors: [],
    });
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 100,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  handler: (_req, res) => {
    res.status(429).json({
      success: false,

      statusCode: 429,

      message: "Too many authentication requests. Please try again later.",

      errors: [],
    });
  },
});
