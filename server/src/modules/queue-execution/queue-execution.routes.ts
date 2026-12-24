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
  callNextCustomerController,
  startCustomerServiceController,
  completeCustomerServiceController,
  skipCustomerController,
  cancelBusinessTicketController,
} from "./queue-execution.controller";

const router = Router();

// --------------------------------------------------
// Read rate limiter
// --------------------------------------------------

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

// --------------------------------------------------
// Write rate limiter
// --------------------------------------------------

const executionWriteLimiter = rateLimit({
  windowMs: QUEUE_EXECUTION_CONFIG.WRITE_RATE_LIMIT_WINDOW_MS,

  limit: QUEUE_EXECUTION_CONFIG.WRITE_RATE_LIMIT,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,

    message: "Too many queue execution requests. Please try again shortly.",

    code: "RATE_LIMIT_EXCEEDED",
  },
});

// --------------------------------------------------
// Shared middleware
// --------------------------------------------------

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  next();
});

router.use(
  authenticate,

  authorize(UserRole.BUSINESS_OWNER),
);

// --------------------------------------------------
// Read endpoints
// --------------------------------------------------

router.get(
  "/:queueId/overview",

  executionReadLimiter,

  asyncHandler(getQueueExecutionOverviewController),
);

router.get(
  "/:queueId/tickets",

  executionReadLimiter,

  asyncHandler(getQueueTicketsController),
);

router.get(
  "/:queueId/tickets/:ticketId",

  executionReadLimiter,

  asyncHandler(getQueueTicketByIdController),
);

// --------------------------------------------------
// Call next customer
// --------------------------------------------------

router.post(
  "/:queueId/call-next",

  executionWriteLimiter,

  asyncHandler(callNextCustomerController),
);

// --------------------------------------------------
// Start service
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/start",

  executionWriteLimiter,

  asyncHandler(startCustomerServiceController),
);

// --------------------------------------------------
// Complete service
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/complete",

  executionWriteLimiter,

  asyncHandler(completeCustomerServiceController),
);

// --------------------------------------------------
// Skip customer
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/skip",

  executionWriteLimiter,

  asyncHandler(skipCustomerController),
);

// --------------------------------------------------
// Cancel ticket
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/cancel",

  executionWriteLimiter,

  asyncHandler(cancelBusinessTicketController),
);

export default router;
