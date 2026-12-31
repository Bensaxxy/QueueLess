
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import {
  uploadBusinessLogo,
} from "../../../middleware/upload.middleware";
import { requireBusinessPermission } from "../../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../../team/team.constants";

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
  requireBusinessPermission(TEAM_PERMISSIONS.BUSINESS_UPDATE),
  brandingRateLimiter,
  uploadBusinessLogo,
  asyncHandler(uploadLogoController)
);

router.delete(
  "/logo",
  requireBusinessPermission(TEAM_PERMISSIONS.BUSINESS_UPDATE),
  brandingRateLimiter,
  asyncHandler(removeLogoController)
);

export default router;
