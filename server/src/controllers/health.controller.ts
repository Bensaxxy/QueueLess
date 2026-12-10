import type { Request, Response } from "express";

import mongoose from "mongoose";

import { ApiResponse } from "../utils/api-response";
import { env } from "../config/env";

import { isDatabaseConnected } from "../config/database";

export const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json(
    new ApiResponse(200, "QueueLess API is running", {
      status: "healthy",
      environment: env.NODE_ENV,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    }),
  );
};

export const getReadiness = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const database = mongoose.connection.db;

    if (!isDatabaseConnected() || !database) {
      throw new Error("MongoDB is not connected");
    }

    await database.admin().ping();

    res.status(200).json(
      new ApiResponse(200, "QueueLess is ready", {
        status: "ready",
        database: "connected",
        timestamp: new Date().toISOString(),
      }),
    );
  } catch (error) {
    console.error("Database readiness check failed:", error);

    res.status(503).json(
      new ApiResponse(503, "QueueLess is not ready", {
        status: "unavailable",
        database: "unavailable",
        timestamp: new Date().toISOString(),
      }),
    );
  }
};
