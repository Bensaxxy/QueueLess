import type {
  AnalyticsMetricKey,
  AnalyticsQuery,
} from "../../analytics/types/analytics.types";

export const DASHBOARD_CONFIG = {
  DEFAULT_REPORTING_RANGE: "last_7_days",
  REFRESH_FEEDBACK_DURATION_MS: 5_000,
} as const;

export const DASHBOARD_REPORTING_QUERY = {
  range: DASHBOARD_CONFIG.DEFAULT_REPORTING_RANGE,
  timezone: "UTC",
} satisfies AnalyticsQuery;

export const DASHBOARD_PRIMARY_METRICS = [
  "totalTickets",
  "completedTickets",
  "averageWaitingTime",
  "completionRate",
] as const satisfies readonly AnalyticsMetricKey[];

export const DASHBOARD_ROUTES = {
  QUEUES: "/dashboard/queues",
  SERVICES: "/dashboard/services",
  CUSTOMERS: "/dashboard/customers",
  ANALYTICS: "/dashboard/analytics",
  SETTINGS: "/dashboard/settings",
} as const;

export const DASHBOARD_CARD_CLASS =
  "min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5";
