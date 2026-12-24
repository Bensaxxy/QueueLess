import { QueueStatus, TicketStatus } from "../../types/enums";

export const QUEUE_EXECUTION_CONFIG = {
  DEFAULT_PAGE: 1,

  DEFAULT_LIMIT: 20,

  MAX_LIMIT: 100,

  MAX_SEARCH_LENGTH: 100,

  MAX_PAGE: 10_000,

  WAITING_PREVIEW_LIMIT: 10,

  READ_RATE_LIMIT: 300,

  READ_RATE_LIMIT_WINDOW_MS: 60_000,

  WRITE_RATE_LIMIT: 60,

  WRITE_RATE_LIMIT_WINDOW_MS: 60_000,
  IDEMPOTENCY_RETENTION_MS: 7 * 24 * 60 * 60 * 1000,

  IDEMPOTENCY_INDEX_NAME: "unique_queue_execution_request",

  SERVING_TICKET_INDEX_NAME: "unique_serving_ticket_per_queue",
} as const;

export const QUEUE_EXECUTION_ERROR_CODES = {
  BUSINESS_NOT_FOUND: "BUSINESS_NOT_FOUND",

  QUEUE_NOT_FOUND: "QUEUE_NOT_FOUND",

  TICKET_NOT_FOUND: "TICKET_NOT_FOUND",

  QUEUE_ARCHIVED: "QUEUE_ARCHIVED",

  QUEUE_CLOSED: "QUEUE_CLOSED",

  NO_WAITING_CUSTOMERS: "NO_WAITING_CUSTOMERS",

  ACTIVE_CUSTOMER_EXISTS: "ACTIVE_CUSTOMER_EXISTS",

  INVALID_TICKET_TRANSITION: "INVALID_TICKET_TRANSITION",

  QUEUE_CAPACITY_REACHED: "QUEUE_CAPACITY_REACHED",

  QUEUE_EXECUTION_CONFLICT: "QUEUE_EXECUTION_CONFLICT",

  INCONSISTENT_QUEUE_STATE: "INCONSISTENT_QUEUE_STATE",

  STALE_EXECUTION_REQUEST: "STALE_EXECUTION_REQUEST",
  IDEMPOTENCY_REQUEST_CONFLICT: "IDEMPOTENCY_REQUEST_CONFLICT",

  IDEMPOTENCY_RESPONSE_UNAVAILABLE: "IDEMPOTENCY_RESPONSE_UNAVAILABLE",
} as const;

export const ACTIVE_TICKET_STATUSES: readonly TicketStatus[] = [
  TicketStatus.WAITING,
  TicketStatus.CALLED,
  TicketStatus.IN_SERVICE,
];

export const SERVING_TICKET_STATUSES: readonly TicketStatus[] = [
  TicketStatus.CALLED,
  TicketStatus.IN_SERVICE,
];

export const HISTORY_TICKET_STATUSES: readonly TicketStatus[] = [
  TicketStatus.COMPLETED,
  TicketStatus.SKIPPED,
  TicketStatus.CANCELLED,
];

export const FINAL_TICKET_STATUSES: readonly TicketStatus[] = [
  TicketStatus.COMPLETED,
  TicketStatus.CANCELLED,
];

export const EXECUTABLE_QUEUE_STATUSES: readonly QueueStatus[] = [
  QueueStatus.OPEN,
  QueueStatus.PAUSED,
];

export const ALLOWED_TICKET_TRANSITIONS: Readonly<
  Record<TicketStatus, readonly TicketStatus[]>
> = {
  [TicketStatus.WAITING]: [TicketStatus.CALLED, TicketStatus.CANCELLED],

  [TicketStatus.CALLED]: [
    TicketStatus.IN_SERVICE,
    TicketStatus.SKIPPED,
    TicketStatus.CANCELLED,
  ],

  [TicketStatus.IN_SERVICE]: [TicketStatus.COMPLETED],

  [TicketStatus.SKIPPED]: [TicketStatus.WAITING],

  [TicketStatus.COMPLETED]: [],

  [TicketStatus.CANCELLED]: [],
};
