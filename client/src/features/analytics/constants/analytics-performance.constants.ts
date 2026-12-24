import type {
  AnalyticsSortField,
} from "../types/analytics.types";

import type {
  AnalyticsPerformanceControlsState,
  AnalyticsPerformanceMetricDefinition,
  AnalyticsPerformanceColumn,
} from "../types/analytics-performance.types";

export const ANALYTICS_PERFORMANCE_CONFIG = {
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 50,
  BAR_HEIGHT: 12,
  DEFAULT_VIEW: "chart",
} as const;

export const DEFAULT_ANALYTICS_PERFORMANCE_CONTROLS:
  AnalyticsPerformanceControlsState = {
    sortBy: "completedTickets",
    sortOrder: "desc",
    limit: 10,
    view: "chart",
  };

export const ANALYTICS_PERFORMANCE_LIMITS = [
  5,
  10,
  20,
  50,
] as const;

export const ANALYTICS_PERFORMANCE_METRICS:
  Record<string, AnalyticsPerformanceMetricDefinition> = {
    totalTickets: {
      label: "Total tickets",
      description:
        "Tickets that arrived during the reporting period.",
      format: "number",
      preference: "neutral",
    },

    startedTickets: {
      label: "Started tickets",
      description:
        "Tickets whose service started during the reporting period.",
      format: "number",
      preference: "neutral",
    },

    completedTickets: {
      label: "Completed tickets",
      description:
        "Tickets completed during the reporting period.",
      format: "number",
      preference: "higher",
    },

    cancelledTickets: {
      label: "Cancelled tickets",
      description:
        "Tickets cancelled during the reporting period.",
      format: "number",
      preference: "lower",
    },

    averageWaitingTime: {
      label: "Average waiting time",
      description:
        "Average time spent waiting before service started.",
      format: "duration",
      preference: "lower",
    },

    averageServiceTime: {
      label: "Average service time",
      description:
        "Average duration of completed services.",
      format: "duration",
      preference: "neutral",
    },

    averageTurnaroundTime: {
      label: "Average turnaround time",
      description:
        "Average time between ticket arrival and completion.",
      format: "duration",
      preference: "lower",
    },

    completionRate: {
      label: "Completion rate",
      description:
        "Percentage of resolved tickets that were completed.",
      format: "percentage",
      preference: "higher",
    },

    cancellationRate: {
      label: "Cancellation rate",
      description:
        "Percentage of resolved tickets that were cancelled.",
      format: "percentage",
      preference: "lower",
    },
  };

export const ANALYTICS_PERFORMANCE_TABLE_COLUMNS:
  readonly AnalyticsPerformanceColumn[] = [
    {
      key: "totalTickets",
      label: "Total tickets",
    },
    {
      key: "completedTickets",
      label: "Completed",
    },
    {
      key: "cancelledTickets",
      label: "Cancelled",
    },
    {
      key: "averageWaitingTime",
      label: "Avg. wait",
    },
    {
      key: "averageServiceTime",
      label: "Avg. service",
    },
    {
      key: "completionRate",
      label: "Completion rate",
    },
  ];

export const ANALYTICS_PERFORMANCE_COLORS = {
  QUEUE: "#2563eb",
  SERVICE: "#8b5cf6",
  INACTIVE: "#94a3b8",
} as const;

export const getPerformanceMetricDefinition = (
  metric: AnalyticsSortField,
): AnalyticsPerformanceMetricDefinition => {
  return (
    ANALYTICS_PERFORMANCE_METRICS[metric] ?? {
      label: metric,
      description: "Resource performance metric.",
      format: "number",
      preference: "neutral",
    }
  );
};