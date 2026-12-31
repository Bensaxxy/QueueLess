import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";

import { authorize } from "../../middleware/authorize.middleware";
import { requireBusinessPermission } from "../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../team/team.constants";

import { validateBody } from "../../middleware/validate.middleware";

import { asyncHandler } from "../../utils/async-handler";

import { UserRole } from "../../types/enums";

import {
  createBusinessSchema,
  updateBusinessSchema,
} from "./business.validation";

import {
  createBusinessController,
  getMyBusinessController,
  updateMyBusinessController,
} from "./business.controller";

import brandingRoutes from "./branding/branding.routes";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize(UserRole.BUSINESS_OWNER),
  validateBody(createBusinessSchema),
  asyncHandler(createBusinessController),
);

router.get("/me", asyncHandler(getMyBusinessController));

router.patch(
  "/me",
  requireBusinessPermission(TEAM_PERMISSIONS.BUSINESS_UPDATE),
  validateBody(updateBusinessSchema),
  asyncHandler(updateMyBusinessController),
);

router.use("/me/branding", brandingRoutes);

export default router;
