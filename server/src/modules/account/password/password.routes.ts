import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { validateBody } from "../../../middleware/validate.middleware";

import { asyncHandler } from "../../../utils/async-handler";

import { changePasswordSchema } from "./password.validation";

import { changePasswordController } from "./password.controller";

import { PASSWORD_CONFIG, PASSWORD_MESSAGES } from "./password.constants";

const router = Router();

const passwordChangeLimiter = rateLimit({
  windowMs: PASSWORD_CONFIG.RATE_LIMIT_WINDOW_MS,

  limit: PASSWORD_CONFIG.RATE_LIMIT_MAX_REQUESTS,

  standardHeaders: true,

  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,

    statusCode: 429,

    message: PASSWORD_MESSAGES.TOO_MANY_REQUESTS,

    errors: [],
  },
});

router.post(
  "/",
  passwordChangeLimiter,
  validateBody(changePasswordSchema),
  asyncHandler(changePasswordController),
);

export default router;
