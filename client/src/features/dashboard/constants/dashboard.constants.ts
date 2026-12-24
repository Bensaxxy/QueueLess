import type {
  AnalyticsMetricKey,
  AnalyticsQuery,
} from "../../analytics/types/analytics.types";

import { APP_ROUTES } from "../../../routes/route.constants";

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
  HOME: APP_ROUTES.DASHBOARD,

  QUEUES: APP_ROUTES.QUEUES,

  SERVICES: APP_ROUTES.SERVICES,

  CUSTOMERS: APP_ROUTES.CUSTOMERS,

  ANALYTICS: APP_ROUTES.ANALYTICS,

  SETTINGS: APP_ROUTES.SETTINGS,
} as const;

export const DASHBOARD_CARD_CLASS =
  "min-w-0 rounded-xl border border-gray-200 bg-white p-4   sm:p-5";
