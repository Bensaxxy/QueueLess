import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/api-response";

import { ApiError } from "../../utils/api-error";

import {
  analyticsOverviewQuerySchema,
  analyticsTrendsQuerySchema,
  analyticsStatusDistributionQuerySchema,
  analyticsQueueComparisonQuerySchema,
  analyticsServiceComparisonQuerySchema,
  analyticsPeakHoursQuerySchema,
  analyticsDashboardQuerySchema,
} from "./analytics.validation";

import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getAnalyticsStatusDistribution,
  getAnalyticsQueuePerformance,
  getAnalyticsServicePerformance,
  getAnalyticsPeakHours,
  getAnalyticsDashboard,
} from "./analytics.service";

// --------------------------------------------------
// Resolve authenticated user ID
// --------------------------------------------------

const getAuthenticatedUserId = (req: Request): string => {
  const userId = req.user?.userId;

  if (!userId) {
    throw new ApiError(401, "Authentication is required.");
  }

  return userId;
};

// --------------------------------------------------
// Analytics overview
// --------------------------------------------------

export const getAnalyticsOverviewController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsOverviewQuerySchema.parse(req.query);

  const result = await getAnalyticsOverview(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Analytics overview retrieved successfully.",
        result,
      ),
    );
};

// --------------------------------------------------
// Analytics trends
// --------------------------------------------------

export const getAnalyticsTrendsController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsTrendsQuerySchema.parse(req.query);

  const result = await getAnalyticsTrends(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Analytics trends retrieved successfully.", result),
    );
};

// --------------------------------------------------
// Ticket status distribution
// --------------------------------------------------

export const getAnalyticsStatusDistributionController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsStatusDistributionQuerySchema.parse(req.query);

  const result = await getAnalyticsStatusDistribution(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Ticket status distribution retrieved successfully.",
        result,
      ),
    );
};

// --------------------------------------------------
// Queue performance comparison
// --------------------------------------------------

export const getAnalyticsQueuePerformanceController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsQueueComparisonQuerySchema.parse(req.query);

  const result = await getAnalyticsQueuePerformance(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(200, "Queue performance retrieved successfully.", result),
    );
};

// --------------------------------------------------
// Service performance comparison
// --------------------------------------------------

export const getAnalyticsServicePerformanceController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsServiceComparisonQuerySchema.parse(req.query);

  const result = await getAnalyticsServicePerformance(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Service performance retrieved successfully.",
        result,
      ),
    );
};

// --------------------------------------------------
// Peak customer arrival hours
// --------------------------------------------------

export const getAnalyticsPeakHoursController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsPeakHoursQuerySchema.parse(req.query);

  const result = await getAnalyticsPeakHours(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Peak arrival hours retrieved successfully.",
        result,
      ),
    );
};

// --------------------------------------------------
// Business dashboard analytics
// --------------------------------------------------

export const getAnalyticsDashboardController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const query = analyticsDashboardQuerySchema.parse(req.query);

  const result = await getAnalyticsDashboard(userId, query);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Dashboard analytics retrieved successfully.",
        result,
      ),
    );
};
