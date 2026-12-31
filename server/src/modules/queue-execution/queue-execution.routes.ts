import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { authenticate } from "../../middleware/auth.middleware";

import { requireBusinessPermission } from "../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../team/team.constants";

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
  requeueCustomerController,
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
);

// --------------------------------------------------
// Get queue execution overview
// --------------------------------------------------

router.get(
  "/:queueId/overview",

  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_READ, "queue"),

  executionReadLimiter,

  asyncHandler(getQueueExecutionOverviewController),
);

// --------------------------------------------------
// Get queue tickets
// --------------------------------------------------

router.get(
  "/:queueId/tickets",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_READ, "queue"),

  executionReadLimiter,

  asyncHandler(getQueueTicketsController),
);

// --------------------------------------------------
// Get individual ticket
// --------------------------------------------------

router.get(
  "/:queueId/tickets/:ticketId",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_READ, "queue"),

  executionReadLimiter,

  asyncHandler(getQueueTicketByIdController),
);

// --------------------------------------------------
// Call next customer
// --------------------------------------------------

router.post(
  "/:queueId/call-next",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_CALL, "queue"),

  executionWriteLimiter,

  asyncHandler(callNextCustomerController),
);

// --------------------------------------------------
// Start service
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/start",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_START, "queue"),

  executionWriteLimiter,

  asyncHandler(startCustomerServiceController),
);

// --------------------------------------------------
// Complete service
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/complete",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_COMPLETE, "queue"),

  executionWriteLimiter,

  asyncHandler(completeCustomerServiceController),
);

// --------------------------------------------------
// Skip customer
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/skip",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_SKIP, "queue"),

  executionWriteLimiter,

  asyncHandler(skipCustomerController),
);

// --------------------------------------------------
// Cancel ticket
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/cancel",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_CANCEL, "queue"),

  executionWriteLimiter,

  asyncHandler(cancelBusinessTicketController),
);

// --------------------------------------------------
// Requeue customer
// --------------------------------------------------

router.post(
  "/:queueId/tickets/:ticketId/requeue",

  requireBusinessPermission(TEAM_PERMISSIONS.TICKETS_REQUEUE, "queue"),

  executionWriteLimiter,

  asyncHandler(requeueCustomerController),
);

export default router;
