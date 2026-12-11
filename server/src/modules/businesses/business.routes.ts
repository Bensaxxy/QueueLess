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

const router = Router();

// ========================================
// AUTHENTICATION AND AUTHORIZATION
// ========================================

router.use(authenticate);

router.use(authorize(UserRole.BUSINESS_OWNER));

// ========================================
// CREATE BUSINESS
// ========================================

router.post(
  "/",

  validateBody(createBusinessSchema),

  asyncHandler(createBusinessController),
);

// ========================================
// GET MY BUSINESS
// ========================================

router.get(
  "/me",

  asyncHandler(getMyBusinessController),
);

// ========================================
// UPDATE MY BUSINESS
// ========================================

router.patch(
  "/me",

  validateBody(updateBusinessSchema),

  asyncHandler(updateMyBusinessController),
);

export default router;
