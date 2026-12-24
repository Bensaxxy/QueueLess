import type {
  AnalyticsQuery,
  AnalyticsTrendsQuery,
  AnalyticsComparisonQuery,
  AnalyticsDateRange,
  AnalyticsInterval,
  AnalyticsSortField,
  AnalyticsSortOrder,
  AnalyticsFilterOption,
  AnalyticsFilterState,
  AnalyticsPerformanceState,
  AnalyticsMetricDefinition,
  AnalyticsMetricKey,
  AnalyticsActivitySeries,
  AnalyticsDurationSeries,
} from "../types/analytics.types";

import type { TicketStatus } from "../../customer-tickets/types/customer-ticket.types";

// --------------------------------------------------
// Analytics configuration
// --------------------------------------------------

export const ANALYTICS_CONFIG = {
  DEFAULT_DATE_RANGE: "last_7_days",

  DEFAULT_TIMEZONE: "UTC",

  DEFAULT_INTERVAL: "auto",

  MAX_DATE_RANGE_DAYS: 366,

  DEFAULT_COMPARISON_LIMIT: 10,

  MAX_COMPARISON_LIMIT: 50,

  DEFAULT_SORT_BY: "completedTickets",

  DEFAULT_SORT_ORDER: "desc",

  STALE_TIME_MS: 60_000,

  GC_TIME_MS: 5 * 60_000,

  OVERVIEW_REFETCH_INTERVAL_MS: 60_000,

  DASHBOARD_REFETCH_INTERVAL_MS: 60_000,

  HISTORICAL_REFETCH_INTERVAL_MS: 5 * 60_000,

  MAX_RETRY_ATTEMPTS: 1,

  REQUEST_TIMEOUT_MS: 45_000,

  RATE_LIMIT_RETRY_DELAY_MS: 60_000,

  MAX_TIMEZONE_LENGTH: 100,

  HOURS_PER_DAY: 24,

  PERCENTAGE_DECIMAL_PLACES: 1,

  DURATION_DECIMAL_PLACES: 1,
} as const;

// --------------------------------------------------
// Analytics API endpoints
// --------------------------------------------------

export const ANALYTICS_ENDPOINTS = {
  OVERVIEW: "/analytics/overview",

  TRENDS: "/analytics/trends",

  STATUS_DISTRIBUTION: "/analytics/status-distribution",

  QUEUES: "/analytics/queues",

  SERVICES: "/analytics/services",

  PEAK_HOURS: "/analytics/peak-hours",

  DASHBOARD: "/analytics/dashboard",
} as const;

// --------------------------------------------------
// Analytics date range options
// --------------------------------------------------

export const ANALYTICS_DATE_RANGE_OPTIONS: readonly AnalyticsFilterOption<AnalyticsDateRange>[] =
  [
    {
      label: "Today",
      value: "today",
    },

    {
      label: "Yesterday",
      value: "yesterday",
    },

    {
      label: "Last 7 days",
      value: "last_7_days",
    },

    {
      label: "Last 30 days",
      value: "last_30_days",
    },

    {
      label: "Last 90 days",
      value: "last_90_days",
    },

    {
      label: "This month",
      value: "this_month",
    },

    {
      label: "Last month",
      value: "last_month",
    },

    {
      label: "This year",
      value: "this_year",
    },

    {
      label: "Custom range",
      value: "custom",
    },
  ];

// --------------------------------------------------
// Reporting interval options
// --------------------------------------------------

export const ANALYTICS_INTERVAL_OPTIONS: readonly AnalyticsFilterOption<AnalyticsInterval>[] =
  [
    {
      label: "Automatic",
      value: "auto",
    },

    {
      label: "Hourly",
      value: "hour",
    },

    {
      label: "Daily",
      value: "day",
    },

    {
      label: "Weekly",
      value: "week",
    },

    {
      label: "Monthly",
      value: "month",
    },
  ];

// --------------------------------------------------
// Performance sorting options
// --------------------------------------------------

export const ANALYTICS_SORT_FIELD_OPTIONS: readonly AnalyticsFilterOption<AnalyticsSortField>[] =
  [
    {
      label: "Total tickets",
      value: "totalTickets",
    },

    {
      label: "Completed tickets",
      value: "completedTickets",
    },

    {
      label: "Cancelled tickets",
      value: "cancelledTickets",
    },

    {
      label: "Average waiting time",
      value: "averageWaitingTime",
    },

    {
      label: "Average service time",
      value: "averageServiceTime",
    },

    {
      label: "Average turnaround time",
      value: "averageTurnaroundTime",
    },

    {
      label: "Completion rate",
      value: "completionRate",
    },
  ];

// --------------------------------------------------
// Sort order options
// --------------------------------------------------

export const ANALYTICS_SORT_ORDER_OPTIONS: readonly AnalyticsFilterOption<AnalyticsSortOrder>[] =
  [
    {
      label: "Highest first",
      value: "desc",
    },

    {
      label: "Lowest first",
      value: "asc",
    },
  ];

// --------------------------------------------------
// Performance result limits
// --------------------------------------------------

export const ANALYTICS_COMPARISON_LIMIT_OPTIONS = [5, 10, 20, 50] as const;

// --------------------------------------------------
// Backend reporting bucket limits
// --------------------------------------------------

export const ANALYTICS_BUCKET_LIMITS = {
  hour: 48,

  day: 366,

  week: 54,

  month: 13,
} as const;

// --------------------------------------------------
// Default analytics query
// --------------------------------------------------

export const DEFAULT_ANALYTICS_QUERY: AnalyticsQuery = {
  range: ANALYTICS_CONFIG.DEFAULT_DATE_RANGE,

  timezone: ANALYTICS_CONFIG.DEFAULT_TIMEZONE,
};

// --------------------------------------------------
// Default analytics filter state
// --------------------------------------------------

export const DEFAULT_ANALYTICS_FILTER_STATE: AnalyticsFilterState = {
  range: ANALYTICS_CONFIG.DEFAULT_DATE_RANGE,

  timezone: ANALYTICS_CONFIG.DEFAULT_TIMEZONE,

  startDate: "",

  endDate: "",

  queueId: null,

  serviceId: null,

  interval: ANALYTICS_CONFIG.DEFAULT_INTERVAL,
};

// --------------------------------------------------
// Default performance comparison state
// --------------------------------------------------

export const DEFAULT_ANALYTICS_PERFORMANCE_STATE: AnalyticsPerformanceState = {
  sortBy: ANALYTICS_CONFIG.DEFAULT_SORT_BY,

  sortOrder: ANALYTICS_CONFIG.DEFAULT_SORT_ORDER,

  limit: ANALYTICS_CONFIG.DEFAULT_COMPARISON_LIMIT,
};

// --------------------------------------------------
// Metric definitions
// --------------------------------------------------

export const ANALYTICS_METRIC_DEFINITIONS: Record<
  AnalyticsMetricKey,
  AnalyticsMetricDefinition
> = {
  totalTickets: {
    key: "totalTickets",

    label: "Total tickets",

    description:
      "Customers who joined a queue during the selected reporting period.",

    format: "number",

    preference: "neutral",
  },

  startedTickets: {
    key: "startedTickets",

    label: "Service starts",

    description:
      "Tickets whose recorded service started during the selected reporting period.",

    format: "number",

    preference: "neutral",
  },

  completedTickets: {
    key: "completedTickets",

    label: "Completed tickets",

    description:
      "Tickets successfully completed during the selected reporting period.",

    format: "number",

    preference: "higher",
  },

  cancelledTickets: {
    key: "cancelledTickets",

    label: "Cancelled tickets",

    description: "Tickets cancelled during the selected reporting period.",

    format: "number",

    preference: "lower",
  },

  averageWaitingTime: {
    key: "averageWaitingTime",

    label: "Average waiting time",

    description:
      "Average time between entering the latest queue attempt and starting service.",

    format: "duration",

    preference: "lower",
  },

  averageServiceTime: {
    key: "averageServiceTime",

    label: "Average service time",

    description: "Average time between starting and completing service.",

    format: "duration",

    preference: "neutral",
  },

  averageTurnaroundTime: {
    key: "averageTurnaroundTime",

    label: "Average turnaround time",

    description:
      "Average time between originally joining a queue and completing service.",

    format: "duration",

    preference: "lower",
  },

  completionRate: {
    key: "completionRate",

    label: "Completion rate",

    description:
      "Percentage of resolved tickets that were successfully completed.",

    format: "percentage",

    preference: "higher",
  },

  cancellationRate: {
    key: "cancellationRate",

    label: "Cancellation rate",

    description: "Percentage of resolved tickets that were cancelled.",

    format: "percentage",

    preference: "lower",
  },
};

// --------------------------------------------------
// Primary analytics KPI cards
// --------------------------------------------------

export const ANALYTICS_PRIMARY_METRICS = [
  "totalTickets",

  "completedTickets",

  "averageWaitingTime",

  "averageServiceTime",

  "completionRate",

  "cancelledTickets",
] as const satisfies readonly AnalyticsMetricKey[];

// --------------------------------------------------
// Secondary analytics KPI cards
// --------------------------------------------------

export const ANALYTICS_SECONDARY_METRICS = [
  "startedTickets",

  "averageTurnaroundTime",

  "cancellationRate",
] as const satisfies readonly AnalyticsMetricKey[];

// --------------------------------------------------
// Activity chart colors
// --------------------------------------------------

export const ANALYTICS_ACTIVITY_COLORS: Record<
  AnalyticsActivitySeries,
  string
> = {
  totalTickets: "#2563EB",

  startedTickets: "#7C3AED",

  completedTickets: "#16A34A",

  cancelledTickets: "#DC2626",
};

// --------------------------------------------------
// Duration chart colors
// --------------------------------------------------

export const ANALYTICS_DURATION_COLORS: Record<
  AnalyticsDurationSeries,
  string
> = {
  averageWaitingTime: "#D97706",

  averageServiceTime: "#2563EB",

  averageTurnaroundTime: "#7C3AED",
};

// --------------------------------------------------
// Ticket status colors
// --------------------------------------------------

export const ANALYTICS_STATUS_COLORS: Record<TicketStatus, string> = {
  WAITING: "#D97706",

  CALLED: "#7C3AED",

  IN_SERVICE: "#2563EB",

  COMPLETED: "#16A34A",

  SKIPPED: "#64748B",

  CANCELLED: "#DC2626",
};

// --------------------------------------------------
// Ticket status labels
// --------------------------------------------------

export const ANALYTICS_STATUS_LABELS: Record<TicketStatus, string> = {
  WAITING: "Waiting",

  CALLED: "Called",

  IN_SERVICE: "In service",

  COMPLETED: "Completed",

  SKIPPED: "Skipped",

  CANCELLED: "Cancelled",
};

// --------------------------------------------------
// Peak arrival chart colors
// --------------------------------------------------

export const ANALYTICS_PEAK_HOUR_COLORS = {
  DEFAULT: "#93C5FD",

  PEAK: "#2563EB",
} as const;

// --------------------------------------------------
// Analytics error codes
// --------------------------------------------------

export const ANALYTICS_ERROR_CODES = {
  BUSINESS_NOT_FOUND: "BUSINESS_NOT_FOUND",

  QUEUE_NOT_FOUND: "QUEUE_NOT_FOUND",

  SERVICE_NOT_FOUND: "SERVICE_NOT_FOUND",

  INVALID_DATE_RANGE: "INVALID_ANALYTICS_DATE_RANGE",

  DATE_RANGE_TOO_LARGE: "ANALYTICS_DATE_RANGE_TOO_LARGE",

  INVALID_TIMEZONE: "INVALID_ANALYTICS_TIMEZONE",

  INVALID_INTERVAL: "INVALID_ANALYTICS_INTERVAL",

  BUCKET_LIMIT_EXCEEDED: "ANALYTICS_BUCKET_LIMIT_EXCEEDED",

  AGGREGATION_TIMEOUT: "ANALYTICS_AGGREGATION_TIMEOUT",

  ANALYTICS_UNAVAILABLE: "ANALYTICS_UNAVAILABLE",

  RATE_LIMIT_EXCEEDED: "ANALYTICS_RATE_LIMIT_EXCEEDED",
} as const;

// --------------------------------------------------
// Analytics query keys
// --------------------------------------------------

export const ANALYTICS_QUERY_KEYS = {
  all: ["analytics"] as const,

  business: (businessId: string) => ["analytics", businessId] as const,

  overview: (
    businessId: string,

    query: AnalyticsQuery,
  ) => ["analytics", businessId, "overview", query] as const,

  trends: (
    businessId: string,

    query: AnalyticsTrendsQuery,
  ) => ["analytics", businessId, "trends", query] as const,

  statusDistribution: (
    businessId: string,

    query: AnalyticsQuery,
  ) => ["analytics", businessId, "status-distribution", query] as const,

  queues: (
    businessId: string,

    query: AnalyticsComparisonQuery,
  ) => ["analytics", businessId, "queues", query] as const,

  services: (
    businessId: string,

    query: AnalyticsComparisonQuery,
  ) => ["analytics", businessId, "services", query] as const,

  peakHours: (
    businessId: string,

    query: AnalyticsQuery,
  ) => ["analytics", businessId, "peak-hours", query] as const,

  dashboard: (
    businessId: string,

    query: AnalyticsQuery,
  ) => ["analytics", businessId, "dashboard", query] as const,
};
