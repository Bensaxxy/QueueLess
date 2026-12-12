import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";

import { authorize } from "../../middleware/authorize.middleware";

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

router.use(authorize(UserRole.BUSINESS_OWNER));

router.post(
  "/",
  validateBody(createBusinessSchema),
  asyncHandler(createBusinessController),
);

router.get("/me", asyncHandler(getMyBusinessController));

router.patch(
  "/me",
  validateBody(updateBusinessSchema),
  asyncHandler(updateMyBusinessController),
);

router.use("/me/branding", brandingRoutes);

export default router;
