import type { Request, Response, NextFunction } from "express";

import { env } from "../config/env";
import { ApiError } from "../utils/api-error";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const allowedOrigin = new URL(env.CLIENT_URL).origin;

export const validateOrigin = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");

  if (origin) {
    if (origin !== allowedOrigin) {
      next(new ApiError(403, "Request origin is not allowed"));

      return;
    }

    next();
    return;
  }

  const referer = req.get("referer");

  if (referer) {
    try {
      if (new URL(referer).origin === allowedOrigin) {
        next();
        return;
      }
    } catch {
      // Invalid referer URL.
    }

    next(new ApiError(403, "Request origin is not allowed"));

    return;
  }

  // Allow local API testing with Postman or curl.
  if (env.NODE_ENV === "development" || env.NODE_ENV === "test") {
    next();
    return;
  }

  next(new ApiError(403, "Request origin could not be verified"));
};
