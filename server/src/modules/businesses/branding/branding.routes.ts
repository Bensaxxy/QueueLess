
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import {
  uploadBusinessLogo,
} from "../../../middleware/upload.middleware";

import {
  asyncHandler,
} from "../../../utils/async-handler";

import {
  uploadLogoController,
  removeLogoController,
} from "./branding.controller";

const router = Router();

const brandingRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    statusCode: 429,
    message:
      "Too many branding requests. Please try again later.",
    errors: [],
  },
});

router.post(
  "/logo",
  brandingRateLimiter,
  uploadBusinessLogo,
  asyncHandler(uploadLogoController)
);

router.delete(
  "/logo",
  brandingRateLimiter,
  asyncHandler(removeLogoController)
);

export default router;
