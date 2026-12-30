export const REALTIME_EVENT_CONFIG = {
  VERSION: 1,
  DEDUPLICATION_TTL_MS: 5 * 60 * 1000,
  MAX_TRACKED_EVENTS: 10_000,
  MAX_REQUEST_ID_LENGTH: 128,
} as const;

export const REALTIME_DOMAIN_EVENTS = {
  BUSINESS_CHANGED: "business:changed",
  QUEUE_CHANGED: "queue:changed",
  CUSTOMER_QUEUE_CHANGED: "customer:queue:changed",
  CUSTOMER_TICKET_CHANGED: "customer:ticket:changed",
} as const;

export const QUEUE_EVENT_ACTIONS = [
  "queue.created",
  "queue.updated",
  "queue.opened",
  "queue.paused",
  "queue.closed",
  "queue.archived",
  "queue.restored",
] as const;

export const TICKET_EVENT_ACTIONS = [
  "ticket.created",
  "ticket.called",
  "ticket.started",
  "ticket.completed",
  "ticket.skipped",
  "ticket.requeued",
  "ticket.cancelled",
] as const;

export const SERVICE_EVENT_ACTIONS = [
  "service.created",
  "service.updated",
  "service.activated",
  "service.deactivated",
  "service.deleted",
] as const;

export const TICKET_EXECUTION_EVENT_MAP = {
  CALL_NEXT: "ticket.called",
  START_SERVICE: "ticket.started",
  COMPLETE_SERVICE: "ticket.completed",
  SKIP_CUSTOMER: "ticket.skipped",
  REQUEUE_CUSTOMER: "ticket.requeued",
  CANCEL_TICKET: "ticket.cancelled",
} as const;
