import { Router } from "express";

import healthRoutes from "./health.routes";

import authRoutes from "../modules/auth/auth.routes";

import businessRoutes from "../modules/businesses/business.routes";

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

export default router;
