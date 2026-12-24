import type { TicketSyncEvent } from "./business-sync.types";

import type { TicketExecutionSyncAction } from "./ticket-sync.types";

export const TICKET_SYNC_CONFIG = {
  DEDUPLICATION_TTL_MS: 5 * 60 * 1_000,

  MAX_TRACKED_EVENTS: 2_000,
} as const;

export const TICKET_EXECUTION_SYNC_EVENTS = {
  CALL_NEXT: "ticket.called",

  START_SERVICE: "ticket.started",

  COMPLETE_SERVICE: "ticket.completed",

  SKIP_TICKET: "ticket.skipped",

  REQUEUE_TICKET: "ticket.requeued",

  CANCEL_TICKET: "ticket.cancelled",
} as const satisfies Record<TicketExecutionSyncAction, TicketSyncEvent>;
