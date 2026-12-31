import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";
import { requireBusinessPermission } from "../../middleware/business-permission.middleware";
import { TEAM_PERMISSIONS } from "../team/team.constants";

import {
  preventAnalyticsCaching,
  analyticsRateLimiter,
} from "./analytics.middleware";

import {
  getAnalyticsOverviewController,
  getAnalyticsTrendsController,
  getAnalyticsStatusDistributionController,
  getAnalyticsQueuePerformanceController,
  getAnalyticsServicePerformanceController,
  getAnalyticsPeakHoursController,
  getAnalyticsDashboardController,
} from "./analytics.controller";

// --------------------------------------------------
// Initialize analytics router
// --------------------------------------------------

const router = Router();

// --------------------------------------------------
// Shared analytics middleware
// --------------------------------------------------

router.use(preventAnalyticsCaching);

router.use(authenticate);

router.use(requireBusinessPermission(TEAM_PERMISSIONS.ANALYTICS_READ));

router.use(analyticsRateLimiter);

// --------------------------------------------------
// Analytics overview
// --------------------------------------------------

router.get("/overview", getAnalyticsOverviewController);

// --------------------------------------------------
// Analytics activity trends
// --------------------------------------------------

router.get("/trends", getAnalyticsTrendsController);

// --------------------------------------------------
// Ticket status distribution
// --------------------------------------------------

router.get("/status-distribution", getAnalyticsStatusDistributionController);

// --------------------------------------------------
// Queue performance comparison
// --------------------------------------------------

router.get("/queues", getAnalyticsQueuePerformanceController);

// --------------------------------------------------
// Service performance comparison
// --------------------------------------------------

router.get("/services", getAnalyticsServicePerformanceController);

// --------------------------------------------------
// Peak customer arrival hours
// --------------------------------------------------

router.get("/peak-hours", getAnalyticsPeakHoursController);

// --------------------------------------------------
// Business dashboard analytics
// --------------------------------------------------

router.get("/dashboard", getAnalyticsDashboardController);

export default router;
