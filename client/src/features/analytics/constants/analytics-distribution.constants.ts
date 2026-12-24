import type { AnalyticsStatusDefinition } from "../types/analytics-distribution.types";

export const ANALYTICS_DISTRIBUTION_CONFIG = {
  DONUT_HEIGHT: 280,

  PEAK_HOURS_HEIGHT: 300,

  DONUT_INNER_RADIUS: "68%",

  DONUT_OUTER_RADIUS: "92%",

  DONUT_PADDING_ANGLE: 2,

  BAR_MAX_SIZE: 28,

  BAR_RADIUS: 4,

  HOURS_PER_DAY: 24,

  UNKNOWN_STATUS_COLOR: "#94a3b8",
} as const;

export const ANALYTICS_DISTRIBUTION_STATUS_DEFINITIONS: Record<
  string,
  AnalyticsStatusDefinition
> = {
  WAITING: {
    label: "Waiting",
    color: "#f59e0b",
    description: "Tickets currently waiting to be called.",
  },

  CALLED: {
    label: "Called",
    color: "#2563eb",
    description: "Tickets called but not yet in service.",
  },

  IN_SERVICE: {
    label: "In service",
    color: "#8b5cf6",
    description: "Tickets currently receiving service.",
  },

  COMPLETED: {
    label: "Completed",
    color: "#10b981",
    description: "Tickets that successfully completed service.",
  },

  SKIPPED: {
    label: "Skipped",
    color: "#94a3b8",
    description: "Tickets currently marked as skipped.",
  },

  CANCELLED: {
    label: "Cancelled",
    color: "#ef4444",
    description: "Tickets that have been cancelled.",
  },
};

export const ANALYTICS_DISTRIBUTION_STATUS_ORDER = [
  "COMPLETED",
  "WAITING",
  "CALLED",
  "IN_SERVICE",
  "SKIPPED",
  "CANCELLED",
] as const;

export const ANALYTICS_PEAK_HOURS_CHART_COLORS = {
  DEFAULT: "#93c5fd",
  PEAK: "#2563eb",
  ACTIVE: "#1d4ed8",
} as const;
