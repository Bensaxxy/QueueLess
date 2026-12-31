import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { authenticate } from "../../middleware/auth.middleware";

import { validateBody } from "../../middleware/validate.middleware";

import { asyncHandler } from "../../utils/async-handler";

import { updateAccountProfileSchema } from "./account.validation";

import {
  getAccountProfileController,
  updateAccountProfileController,
} from "./account.controller";

import avatarRoutes from "./avatar/avatar.routes";

import passwordRoutes from "./password/password.routes";

import accountSessionRoutes from "./sessions/account-session.routes";
import { getThemePreferenceController, updateThemePreferenceController } from "./theme-preference.controller";

const router = Router();

const accountUpdateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 20,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,

    statusCode: 429,

    message: "Too many account updates. Please try again later.",

    errors: [],
  },
});

router.use(authenticate);

router.get("/me", asyncHandler(getAccountProfileController));

router.patch(
  "/me",
  accountUpdateLimiter,
  validateBody(updateAccountProfileSchema),
  asyncHandler(updateAccountProfileController),
);

router.get("/me/preferences/theme", asyncHandler(getThemePreferenceController));
router.patch("/me/preferences/theme", accountUpdateLimiter, asyncHandler(updateThemePreferenceController));

router.use("/me/avatar", avatarRoutes);

router.use("/me/password", passwordRoutes);

router.use("/me/sessions", accountSessionRoutes);

export default router;
