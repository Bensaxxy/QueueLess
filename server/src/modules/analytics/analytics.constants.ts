import { TicketStatus } from "../../types/enums";

// --------------------------------------------------
// Time constants
// --------------------------------------------------

export const ANALYTICS_TIME = {
  SECOND_MS: 1_000,

  MINUTE_MS: 60_000,

  HOUR_MS: 60 * 60 * 1_000,

  DAY_MS: 24 * 60 * 60 * 1_000,
} as const;
// --------------------------------------------------
// Analytics configuration
// --------------------------------------------------

export const ANALYTICS_CONFIG = {
  DEFAULT_DATE_RANGE: "last_7_days",

  DEFAULT_TIMEZONE: "UTC",

  MAX_DATE_RANGE_DAYS: 366,

  MAX_AGGREGATION_TIME_MS: 15_000,

  DEFAULT_QUEUE_COMPARISON_LIMIT: 10,

  MAX_QUEUE_COMPARISON_LIMIT: 50,

  DEFAULT_SERVICE_COMPARISON_LIMIT: 10,

  MAX_SERVICE_COMPARISON_LIMIT: 50,

  RATE_LIMIT: 60,

  RATE_LIMIT_WINDOW_MS: 60_000,

  PERCENTAGE_DECIMAL_PLACES: 2,

  DURATION_DECIMAL_PLACES: 2,

  MAX_TIMEZONE_LENGTH: 100,

  MIN_HOUR: 0,

  MAX_HOUR: 23,

  HOURS_PER_DAY: 24,
} as const;

// --------------------------------------------------
// Supported date ranges
// --------------------------------------------------

export const ANALYTICS_DATE_RANGES = [
  "today",
  "yesterday",
  "last_7_days",
  "last_30_days",
  "last_90_days",
  "this_month",
  "last_month",
  "this_year",
  "custom",
] as const;

// --------------------------------------------------
// Supported reporting intervals
// --------------------------------------------------

export const ANALYTICS_INTERVALS = [
  "auto",
  "hour",
  "day",
  "week",
  "month",
] as const;

export const RESOLVED_ANALYTICS_INTERVALS = [
  "hour",
  "day",
  "week",
  "month",
] as const;

// --------------------------------------------------
// Maximum reporting buckets
// --------------------------------------------------

export const ANALYTICS_BUCKET_LIMITS = {
  hour: 48,

  day: 366,

  week: 54,

  month: 13,
} as const;

// --------------------------------------------------
// Analytics grouping dimensions
// --------------------------------------------------

export const ANALYTICS_GROUP_BY = ["queue", "service"] as const;

// --------------------------------------------------
// Performance sorting
// --------------------------------------------------

export const ANALYTICS_SORT_FIELDS = [
  "totalTickets",
  "completedTickets",
  "cancelledTickets",
  "averageWaitingTime",
  "averageServiceTime",
  "averageTurnaroundTime",
  "completionRate",
] as const;

export const ANALYTICS_SORT_ORDERS = ["asc", "desc"] as const;

// --------------------------------------------------
// Active ticket statuses
// --------------------------------------------------

export const ANALYTICS_ACTIVE_STATUSES: readonly TicketStatus[] = [
  TicketStatus.WAITING,

  TicketStatus.CALLED,

  TicketStatus.IN_SERVICE,
];

// --------------------------------------------------
// Serving ticket statuses
// --------------------------------------------------

export const ANALYTICS_SERVING_STATUSES: readonly TicketStatus[] = [
  TicketStatus.CALLED,

  TicketStatus.IN_SERVICE,
];

// --------------------------------------------------
// Resolved ticket statuses
// --------------------------------------------------

export const ANALYTICS_RESOLVED_STATUSES: readonly TicketStatus[] = [
  TicketStatus.COMPLETED,

  TicketStatus.CANCELLED,
];

// --------------------------------------------------
// All supported ticket statuses
// --------------------------------------------------

export const ANALYTICS_TICKET_STATUSES: readonly TicketStatus[] = [
  TicketStatus.WAITING,

  TicketStatus.CALLED,

  TicketStatus.IN_SERVICE,

  TicketStatus.COMPLETED,

  TicketStatus.SKIPPED,

  TicketStatus.CANCELLED,
];

// --------------------------------------------------
// Historical analytics event fields
// --------------------------------------------------

export const ANALYTICS_EVENT_FIELDS = {
  ARRIVAL: "joinedAt",

  SERVICE_START: "startedAt",

  COMPLETION: "completedAt",

  CANCELLATION: "cancelledAt",
} as const;

// --------------------------------------------------
// Analytics duration definitions
// --------------------------------------------------

export const ANALYTICS_DURATION_DEFINITIONS = {
  WAITING: {
    eventField: "startedAt",

    startField: "queuedAt",

    endField: "startedAt",
  },

  SERVICE: {
    eventField: "completedAt",

    startField: "startedAt",

    endField: "completedAt",

    requiredStatus: TicketStatus.COMPLETED,
  },

  TURNAROUND: {
    eventField: "completedAt",

    startField: "joinedAt",

    endField: "completedAt",

    requiredStatus: TicketStatus.COMPLETED,
  },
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
  INVALID_LIMIT: "INVALID_ANALYTICS_LIMIT",
  INVALID_INTERVAL: "INVALID_ANALYTICS_INTERVAL",

  BUCKET_LIMIT_EXCEEDED: "ANALYTICS_BUCKET_LIMIT_EXCEEDED",

  AGGREGATION_TIMEOUT: "ANALYTICS_AGGREGATION_TIMEOUT",
  RATE_LIMIT_EXCEEDED: "ANALYTICS_RATE_LIMIT_EXCEEDED",
  ANALYTICS_UNAVAILABLE: "ANALYTICS_UNAVAILABLE",
} as const;
