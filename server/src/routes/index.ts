import { Router } from "express";

import healthRoutes from "./health.routes";

import authRoutes from "../modules/auth/auth.routes";

import businessRoutes from "../modules/businesses/business.routes";
import serviceRoutes from "../modules/services/service.routes";
import accountRoutes from "../modules/account/account.routes";

const router = Router();

// ========================================
// HEALTH ROUTES
// ========================================

router.use(
  "/health",

  healthRoutes,
);

// ========================================
// AUTHENTICATION ROUTES
// ========================================

router.use(
  "/auth",

  authRoutes,
);

// ========================================
// BUSINESS ROUTES
// ========================================

router.use(
  "/businesses",

  businessRoutes,
);

router.use("/account", accountRoutes);

router.use("/services", serviceRoutes);
export default router;
