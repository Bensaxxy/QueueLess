import type { ExecutionAction } from "../types/execution-actions.types";

export const EXECUTION_ACTION_CONFIG = {
  FEEDBACK_DURATION: 6_000,
} as const;

export const EXECUTION_ACTION_ENDPOINTS: Record<
  Exclude<ExecutionAction, "CALL_NEXT">,
  string
> = {
  START_SERVICE: "start",

  COMPLETE_SERVICE: "complete",

  SKIP_CUSTOMER: "skip",

  CANCEL_TICKET: "cancel",

  REQUEUE_CUSTOMER: "requeue",
};

export const EXECUTION_ACTION_LABELS: Record<ExecutionAction, string> = {
  CALL_NEXT: "Call next customer",

  START_SERVICE: "Start service",

  COMPLETE_SERVICE: "Complete service",

  SKIP_CUSTOMER: "Skip customer",

  CANCEL_TICKET: "Cancel ticket",

  REQUEUE_CUSTOMER: "Return to queue",
};

export const EXECUTION_ACTION_PENDING_LABELS: Record<ExecutionAction, string> =
  {
    CALL_NEXT: "Calling customer...",

    START_SERVICE: "Starting service...",

    COMPLETE_SERVICE: "Completing service...",

    SKIP_CUSTOMER: "Skipping customer...",

    CANCEL_TICKET: "Cancelling ticket...",

    REQUEUE_CUSTOMER: "Returning customer...",
  };

export const EXECUTION_ACTION_ERROR_CODES = {
  STALE_EXECUTION_REQUEST: "STALE_EXECUTION_REQUEST",

  IDEMPOTENCY_REQUEST_CONFLICT: "IDEMPOTENCY_REQUEST_CONFLICT",

  IDEMPOTENCY_RESPONSE_UNAVAILABLE: "IDEMPOTENCY_RESPONSE_UNAVAILABLE",

  ACTIVE_CUSTOMER_EXISTS: "ACTIVE_CUSTOMER_EXISTS",

  NO_WAITING_CUSTOMERS: "NO_WAITING_CUSTOMERS",

  INVALID_TICKET_TRANSITION: "INVALID_TICKET_TRANSITION",

  QUEUE_CAPACITY_REACHED: "QUEUE_CAPACITY_REACHED",

  QUEUE_EXECUTION_CONFLICT: "QUEUE_EXECUTION_CONFLICT",

  INCONSISTENT_QUEUE_STATE: "INCONSISTENT_QUEUE_STATE",

  QUEUE_ARCHIVED: "QUEUE_ARCHIVED",

  QUEUE_CLOSED: "QUEUE_CLOSED",

  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
} as const;
