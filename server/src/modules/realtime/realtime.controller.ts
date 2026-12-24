import type {
  Request,
  Response,
} from "express";

import {
  getRealtimeHealthStatus,
} from "./realtime.server";

export const getRealtimeHealth = (
  _request: Request,

  response: Response,
): void => {
  const health =
    getRealtimeHealthStatus();

  const isAvailable =
    health.status === "running" ||
    health.status === "disabled";

  response.setHeader(
    "Cache-Control",

    "no-store",
  );

  response
    .status(
      isAvailable ? 200 : 503,
    )
    .json({
      success: isAvailable,

      message: isAvailable
        ? "Real-time infrastructure is available."
        : "Real-time infrastructure is unavailable.",

      data: {
        enabled:
          health.enabled,

        status:
          health.status,

        protocolVersion:
          health.protocolVersion,
      },
    });
};