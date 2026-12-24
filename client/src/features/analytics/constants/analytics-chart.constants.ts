import type {
  AnalyticsInterval,
} from "../types/analytics.types";

import type {
  AnalyticsActivitySeriesKey,
  AnalyticsDurationSeriesKey,
  AnalyticsChartSeries,
} from "../types/analytics-chart.types";

export const ANALYTICS_CHART_CONFIG = {
  ACTIVITY_HEIGHT: 320,
  DURATION_HEIGHT: 320,

  STROKE_WIDTH: 2.5,

  ACTIVE_DOT_RADIUS: 5,

  ANIMATION_DURATION: 350,

  MAX_AXIS_TICKS: 8,

  GRID_COLOR: "currentColor",

  AXIS_FONT_SIZE: 11,
} as const;

export const ANALYTICS_CHART_COLORS = {
  ARRIVALS: "#2563eb",
  STARTED: "#8b5cf6",
  COMPLETED: "#10b981",
  CANCELLED: "#ef4444",

  WAITING: "#f59e0b",
  SERVICE: "#2563eb",
  TURNAROUND: "#8b5cf6",
} as const;

export const ANALYTICS_ACTIVITY_SERIES = [
  {
    key: "totalTickets",
    label: "Arrivals",
    color: ANALYTICS_CHART_COLORS.ARRIVALS,
    description: "Original ticket arrivals.",
  },
  {
    key: "startedTickets",
    label: "Started",
    color: ANALYTICS_CHART_COLORS.STARTED,
    description: "Tickets that started service.",
  },
  {
    key: "completedTickets",
    label: "Completed",
    color: ANALYTICS_CHART_COLORS.COMPLETED,
    description: "Successfully completed tickets.",
  },
  {
    key: "cancelledTickets",
    label: "Cancelled",
    color: ANALYTICS_CHART_COLORS.CANCELLED,
    description: "Cancelled tickets.",
  },
] as const satisfies readonly AnalyticsChartSeries<
  AnalyticsActivitySeriesKey
>[];

export const ANALYTICS_DURATION_SERIES = [
  {
    key: "averageWaitingTime",
    label: "Waiting time",
    color: ANALYTICS_CHART_COLORS.WAITING,
    description:
      "Time from latest queue entry to service start.",
  },
  {
    key: "averageServiceTime",
    label: "Service time",
    color: ANALYTICS_CHART_COLORS.SERVICE,
    description:
      "Time from service start to completion.",
  },
  {
    key: "averageTurnaroundTime",
    label: "Turnaround time",
    color: ANALYTICS_CHART_COLORS.TURNAROUND,
    description:
      "Time from original arrival to completion.",
  },
] as const satisfies readonly AnalyticsChartSeries<
  AnalyticsDurationSeriesKey
>[];

export const ANALYTICS_CHART_INTERVAL_OPTIONS: readonly {
  value: AnalyticsInterval;
  label: string;
}[] = [
  {
    value: "auto",
    label: "Automatic",
  },
  {
    value: "hour",
    label: "Hourly",
  },
  {
    value: "day",
    label: "Daily",
  },
  {
    value: "week",
    label: "Weekly",
  },
  {
    value: "month",
    label: "Monthly",
  },
];