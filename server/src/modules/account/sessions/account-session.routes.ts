import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { asyncHandler } from "../../../utils/async-handler";

import {
  ACCOUNT_SESSION_CONFIG,
  ACCOUNT_SESSION_MESSAGES,
} from "./account-session.constants";

import {
  getAccountSessionsController,
  revokeAccountSessionController,
  revokeOtherSessionsController,
} from "./account-session.controller";

const router = Router();

const accountSessionRateLimiter = rateLimit({
  windowMs: ACCOUNT_SESSION_CONFIG.RATE_LIMIT_WINDOW_MS,

  limit: ACCOUNT_SESSION_CONFIG.RATE_LIMIT_MAX_REQUESTS,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message: ACCOUNT_SESSION_MESSAGES.TOO_MANY_REQUESTS,

    errors: [],
  },
});

router.use(accountSessionRateLimiter);

router.get("/", asyncHandler(getAccountSessionsController));

router.delete("/others", asyncHandler(revokeOtherSessionsController));

router.delete("/:sessionId", asyncHandler(revokeAccountSessionController));

export default router;
