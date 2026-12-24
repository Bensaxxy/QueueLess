import type {
  ExecutionActionConfig,
  ExecutionTicketListParams,
  ExecutionTicketFilter,
  ExecutionTicketSort,
  ExecutionSortOrder,
  QueueExecutionAction,
  TicketStatus,
} from "../types/queue-execution.types";

// --------------------------------------------------
// Configuration
// --------------------------------------------------

export const QUEUE_EXECUTION_CONFIG = {
  PAGE_SIZE: 20,

  MAX_PAGE_SIZE: 100,

  MAX_SEARCH_LENGTH: 100,

  SEARCH_DEBOUNCE: 350,

  OVERVIEW_POLLING_INTERVAL: 5_000,

  TICKETS_POLLING_INTERVAL: 10_000,

  TICKET_POLLING_INTERVAL: 5_000,

  ERROR_POLLING_INTERVAL: 15_000,

  STALE_THRESHOLD: 20_000,

  QUERY_STALE_TIME: 0,
} as const;

// --------------------------------------------------
// Query keys
// --------------------------------------------------

export const EXECUTION_QUERY_KEYS = {
  all: ["queue-execution"] as const,

  business: (businessId: string) => ["queue-execution", businessId] as const,

  queue: (businessId: string, queueId: string) =>
    ["queue-execution", businessId, queueId] as const,

  overview: (businessId: string, queueId: string) =>
    ["queue-execution", businessId, queueId, "overview"] as const,

  lists: (businessId: string, queueId: string) =>
    ["queue-execution", businessId, queueId, "tickets"] as const,

  list: (
    businessId: string,
    queueId: string,
    params: ExecutionTicketListParams,
  ) => ["queue-execution", businessId, queueId, "tickets", params] as const,

  detail: (businessId: string, queueId: string, ticketId: string) =>
    ["queue-execution", businessId, queueId, "ticket", ticketId] as const,
};

// --------------------------------------------------
// Default ticket list parameters
// --------------------------------------------------

export const DEFAULT_EXECUTION_TICKET_PARAMS: ExecutionTicketListParams = {
  page: 1,

  limit: QUEUE_EXECUTION_CONFIG.PAGE_SIZE,

  search: "",

  status: "active",

  sortBy: "queueOrder",

  sortOrder: "asc",
};

// --------------------------------------------------
// Ticket statuses
// --------------------------------------------------

export const ACTIVE_EXECUTION_TICKET_STATUSES: readonly TicketStatus[] = [
  "WAITING",

  "CALLED",

  "IN_SERVICE",
];

export const SERVING_EXECUTION_TICKET_STATUSES: readonly TicketStatus[] = [
  "CALLED",

  "IN_SERVICE",
];

export const HISTORY_EXECUTION_TICKET_STATUSES: readonly TicketStatus[] = [
  "COMPLETED",

  "SKIPPED",

  "CANCELLED",
];

export const FINAL_EXECUTION_TICKET_STATUSES: readonly TicketStatus[] = [
  "COMPLETED",

  "CANCELLED",
];

// --------------------------------------------------
// Status filter options
// --------------------------------------------------

export const EXECUTION_STATUS_OPTIONS: {
  label: string;

  value: ExecutionTicketFilter;
}[] = [
  {
    label: "All customers",

    value: "all",
  },

  {
    label: "Active customers",

    value: "active",
  },

  {
    label: "Waiting",

    value: "WAITING",
  },

  {
    label: "Called",

    value: "CALLED",
  },

  {
    label: "In service",

    value: "IN_SERVICE",
  },

  {
    label: "Completed",

    value: "COMPLETED",
  },

  {
    label: "Skipped",

    value: "SKIPPED",
  },

  {
    label: "Cancelled",

    value: "CANCELLED",
  },

  {
    label: "History",

    value: "history",
  },
];

// --------------------------------------------------
// Sorting options
// --------------------------------------------------

export const EXECUTION_SORT_OPTIONS: {
  label: string;

  sortBy: ExecutionTicketSort;

  sortOrder: ExecutionSortOrder;
}[] = [
  {
    label: "Queue order",

    sortBy: "queueOrder",

    sortOrder: "asc",
  },

  {
    label: "Recently joined",

    sortBy: "joinedAt",

    sortOrder: "desc",
  },

  {
    label: "Oldest first",

    sortBy: "joinedAt",

    sortOrder: "asc",
  },

  {
    label: "Recently updated",

    sortBy: "updatedAt",

    sortOrder: "desc",
  },

  {
    label: "Ticket number: ascending",

    sortBy: "ticketNumber",

    sortOrder: "asc",
  },

  {
    label: "Ticket number: descending",

    sortBy: "ticketNumber",

    sortOrder: "desc",
  },
];

// --------------------------------------------------
// Execution action configuration
// --------------------------------------------------

export const EXECUTION_ACTION_CONFIG: Record<
  QueueExecutionAction,
  ExecutionActionConfig
> = {
  CALL_NEXT: {
    label: "Call next customer",

    loadingLabel: "Calling customer...",

    title: "Call next customer",

    description: "Notify the next customer that it is their turn.",

    requiresConfirmation: false,

    destructive: false,
  },

  START_SERVICE: {
    label: "Start service",

    loadingLabel: "Starting service...",

    title: "Start customer service",

    description: "Mark this customer as currently receiving service.",

    requiresConfirmation: false,

    destructive: false,
  },

  COMPLETE_SERVICE: {
    label: "Complete service",

    loadingLabel: "Completing service...",

    title: "Complete customer service",

    description:
      "Mark this customer's service as completed and free a space in the queue.",

    requiresConfirmation: true,

    destructive: false,
  },

  SKIP_CUSTOMER: {
    label: "Skip customer",

    loadingLabel: "Skipping customer...",

    title: "Skip customer",

    description:
      "Remove this customer from the active queue. They can be returned to the waiting queue later.",

    requiresConfirmation: true,

    destructive: false,
  },

  CANCEL_TICKET: {
    label: "Cancel ticket",

    loadingLabel: "Cancelling ticket...",

    title: "Cancel customer ticket",

    description:
      "Permanently cancel this customer's ticket and remove them from the active queue. This action cannot be undone.",

    requiresConfirmation: true,

    destructive: true,
  },

  REQUEUE_CUSTOMER: {
    label: "Return to queue",

    loadingLabel: "Returning customer...",

    title: "Return customer to queue",

    description:
      "Return this customer to the end of the waiting queue using their existing ticket.",

    requiresConfirmation: true,

    destructive: false,
  },
};

// --------------------------------------------------
// Backend error codes
// --------------------------------------------------

export const EXECUTION_ERROR_CODES = {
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
