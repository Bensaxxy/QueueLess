import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { uploadAccountAvatar } from "../../../middleware/upload.middleware";

import { asyncHandler } from "../../../utils/async-handler";

import {
  uploadAvatarController,
  removeAvatarController,
} from "./avatar.controller";

const router = Router();

const avatarRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message: "Too many profile picture requests. Please try again later.",

    errors: [],
  },
});

router.post(
  "/",
  avatarRateLimiter,
  uploadAccountAvatar,
  asyncHandler(uploadAvatarController),
);

router.delete("/", avatarRateLimiter, asyncHandler(removeAvatarController));

export default router;
