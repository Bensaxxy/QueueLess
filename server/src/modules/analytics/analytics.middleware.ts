import type { Request, Response, NextFunction } from "express";

import { rateLimit, ipKeyGenerator } from "express-rate-limit";

import { ApiError } from "../../utils/api-error";

import { ANALYTICS_CONFIG, ANALYTICS_ERROR_CODES } from "./analytics.constants";

// --------------------------------------------------
// Prevent caching of private analytics responses
// --------------------------------------------------

export const preventAnalyticsCaching = (
  _req: Request,
  res: Response,
  next: NextFunction,
): void => {
  res.setHeader(
    "Cache-Control",
    "private, no-store, no-cache, max-age=0, must-revalidate",
  );

  res.setHeader("Pragma", "no-cache");

  res.setHeader("Expires", "0");

  next();
};

// --------------------------------------------------
// Analytics-specific rate limiter
// --------------------------------------------------

export const analyticsRateLimiter = rateLimit({
  windowMs: ANALYTICS_CONFIG.RATE_LIMIT_WINDOW_MS,

  limit: ANALYTICS_CONFIG.RATE_LIMIT,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  identifier: "business-analytics",

  // Rate-limit authenticated users independently.

  keyGenerator: (req: Request): string => {
    const userId = req.user?.userId;

    if (userId) {
      return `analytics:user:${userId}`;
    }

    return `analytics:ip:${ipKeyGenerator(
      req.ip ?? req.socket.remoteAddress ?? "0.0.0.0",
    )}`;
  },

  // Count both successful and failed requests.

  skipSuccessfulRequests: false,

  skipFailedRequests: false,

  // Forward the standardized API error.

  handler: (_req: Request, _res: Response, next: NextFunction): void => {
    next(
      new ApiError(
        429,

        "Too many analytics requests. Please wait a moment before trying again.",

        [],

        ANALYTICS_ERROR_CODES.RATE_LIMIT_EXCEEDED,
      ),
    );
  },
});
