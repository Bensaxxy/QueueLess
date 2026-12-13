
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { asyncHandler } from "../../utils/async-handler";

import { getPublicQueueController } from "./public-queue.controller";

const router = Router();

const publicQueueLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 120,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,
    statusCode: 429,
    message:
      "Too many requests. Please try again shortly.",
  },
});

router.get(
  "/:businessSlug/:queueSlug",

  publicQueueLimiter,

  asyncHandler(
    getPublicQueueController
  )
);

export default router;
