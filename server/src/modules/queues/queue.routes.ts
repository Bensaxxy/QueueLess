
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { UserRole } from "../../types/enums";

import {
  authenticate,
} from "../../middleware/auth.middleware";

import {
  authorize,
} from "../../middleware/authorize.middleware";

import {
  validateBody,
} from "../../middleware/validate.middleware";

import {
  asyncHandler,
} from "../../utils/async-handler";

import {
  createQueueSchema,
  updateQueueSchema,
  updateQueueStatusSchema,
  updateQueueArchiveSchema,
} from "./queue.validation";

import {
  createQueueController,
  getQueuesController,
  getQueueController,
  updateQueueController,
  updateQueueStatusController,
  updateQueueArchiveController,
} from "./queue.controller";

const router = Router();

const queueMutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 100,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message:
      "Too many queue management requests. Please try again later.",

    errors: [],
  },
});

router.use(
  authenticate,
  authorize(UserRole.BUSINESS_OWNER)
);

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  next();
});

router.post(
  "/",
  queueMutationLimiter,
  validateBody(createQueueSchema),
  asyncHandler(createQueueController)
);

router.get(
  "/",
  asyncHandler(getQueuesController)
);

router.get(
  "/:queueId",
  asyncHandler(getQueueController)
);

router.patch(
  "/:queueId",
  queueMutationLimiter,
  validateBody(updateQueueSchema),
  asyncHandler(updateQueueController)
);

router.patch(
  "/:queueId/status",
  queueMutationLimiter,
  validateBody(updateQueueStatusSchema),
  asyncHandler(
    updateQueueStatusController
  )
);

router.patch(
  "/:queueId/archive",
  queueMutationLimiter,
  validateBody(updateQueueArchiveSchema),
  asyncHandler(
    updateQueueArchiveController
  )
);

export default router;
