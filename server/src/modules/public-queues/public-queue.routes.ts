import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { asyncHandler } from "../../utils/async-handler";

import { getPublicQueueController } from "./public-queue.controller";

import { joinQueueController } from "../tickets/ticket.controller";

import { TICKET_CONFIG } from "../tickets/ticket.constants";

const router = Router();

const publicQueueLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 120,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message: "Too many requests. Please try again shortly.",
  },
});

const joinQueueLimiter = rateLimit({
  windowMs: TICKET_CONFIG.JOIN_RATE_LIMIT_WINDOW_MS,

  limit: TICKET_CONFIG.JOIN_RATE_LIMIT,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message: "Too many queue joining attempts. Please try again later.",
  },
});

router.get(
  "/:businessSlug/:queueSlug",

  publicQueueLimiter,

  asyncHandler(getPublicQueueController),
);

router.post(
  "/:businessSlug/:queueSlug/join",

  joinQueueLimiter,

  asyncHandler(joinQueueController),
);

export default router;
