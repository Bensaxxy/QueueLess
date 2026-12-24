import type { BusinessSyncEvent } from "./business-sync.types";

export type AnalyticsReportName =
  | "overview"
  | "dashboard"
  | "trends"
  | "status-distribution"
  | "queues"
  | "services"
  | "peak-hours";

export const BUSINESS_SYNC_CONFIG = {
  REFETCH_ACTIVE_BY_DEFAULT: true,
} as const;

export const ALL_ANALYTICS_REPORTS = [
  "overview",
  "dashboard",
  "trends",
  "status-distribution",
  "queues",
  "services",
  "peak-hours",
] as const satisfies readonly AnalyticsReportName[];

export const BUSINESS_SYNC_ANALYTICS_REPORTS = {
  // Queue events

  "queue.created": ["overview", "dashboard", "queues", "services"],

  "queue.updated": ["overview", "dashboard", "queues", "services"],

  "queue.status_changed": ["overview", "dashboard", "queues"],

  "queue.archived": ["overview", "dashboard", "queues", "services"],

  "queue.restored": ["overview", "dashboard", "queues", "services"],

  // Service events

  "service.created": ["services"],

  "service.updated": ["overview", "dashboard", "queues", "services"],

  "service.deactivated": ["overview", "dashboard", "queues", "services"],

  "service.activated": ["overview", "dashboard", "queues", "services"],

  // Ticket events

  "ticket.created": ALL_ANALYTICS_REPORTS,

  "ticket.called": ["overview", "dashboard", "status-distribution"],

  "ticket.started": [
    "overview",
    "dashboard",
    "trends",
    "status-distribution",
    "queues",
    "services",
  ],

  "ticket.completed": [
    "overview",
    "dashboard",
    "trends",
    "status-distribution",
    "queues",
    "services",
  ],

  "ticket.skipped": ["overview", "dashboard", "status-distribution"],

  "ticket.requeued": [
    "overview",
    "dashboard",
    "trends",
    "status-distribution",
    "queues",
    "services",
  ],

  "ticket.cancelled": [
    "overview",
    "dashboard",
    "trends",
    "status-distribution",
    "queues",
    "services",
  ],
} as const satisfies Record<BusinessSyncEvent, readonly AnalyticsReportName[]>;
