import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { authenticate } from "../../middleware/auth.middleware";

import { authorize } from "../../middleware/authorize.middleware";

import { UserRole } from "../../types/enums";

import { asyncHandler } from "../../utils/async-handler";

import { QUEUE_EXECUTION_CONFIG } from "./queue-execution.constants";

import {
  getQueueExecutionOverviewController,
  getQueueTicketsController,
  getQueueTicketByIdController,
} from "./queue-execution.controller";

const router = Router();

const executionReadLimiter = rateLimit({
  windowMs: QUEUE_EXECUTION_CONFIG.READ_RATE_LIMIT_WINDOW_MS,

  limit: QUEUE_EXECUTION_CONFIG.READ_RATE_LIMIT,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,

    message: "Too many queue requests. Please try again shortly.",

    code: "RATE_LIMIT_EXCEEDED",
  },
});

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router.use(
  authenticate,

  authorize(UserRole.BUSINESS_OWNER),

  executionReadLimiter,
);

router.get(
  "/:queueId/overview",

  asyncHandler(getQueueExecutionOverviewController),
);

router.get(
  "/:queueId/tickets",

  asyncHandler(getQueueTicketsController),
);

router.get(
  "/:queueId/tickets/:ticketId",

  asyncHandler(getQueueTicketByIdController),
);

export default router;
