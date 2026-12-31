
import { Router } from "express";

import { rateLimit } from "express-rate-limit";


import {
  authenticate,
} from "../../middleware/auth.middleware";

import { requireBusinessPermission } from "../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../team/team.constants";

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
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_CREATE),
  queueMutationLimiter,
  validateBody(createQueueSchema),
  asyncHandler(createQueueController)
);

router.get(
  "/",
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_READ),
  asyncHandler(getQueuesController)
);

router.get(
  "/:queueId",
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_READ, "queue"),
  asyncHandler(getQueueController)
);

router.patch(
  "/:queueId",
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_UPDATE, "queue"),
  queueMutationLimiter,
  validateBody(updateQueueSchema),
  asyncHandler(updateQueueController)
);

router.patch(
  "/:queueId/status",
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_STATUS_MANAGE, "queue"),
  queueMutationLimiter,
  validateBody(updateQueueStatusSchema),
  asyncHandler(
    updateQueueStatusController
  )
);

router.patch(
  "/:queueId/archive",
  requireBusinessPermission(TEAM_PERMISSIONS.QUEUES_ARCHIVE, "queue"),
  queueMutationLimiter,
  validateBody(updateQueueArchiveSchema),
  asyncHandler(
    updateQueueArchiveController
  )
);

export default router;
