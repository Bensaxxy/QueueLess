import type { TicketSyncEvent } from "./business-sync.types";

export type TicketExecutionSyncAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_TICKET"
  | "REQUEUE_TICKET"
  | "CANCEL_TICKET";

export type TicketSyncSource =
  | "business-execution"
  | "customer-join"
  | "customer-cancellation"
  | "realtime";

export interface TicketLifecycleSyncPayload {
  businessId: string;

  queueId: string;

  ticketId?: string;

  event: TicketSyncEvent;

  source: TicketSyncSource;

  requestId?: string;

  executionRevision?: number;

  replayed?: boolean;

  alreadyApplied?: boolean;
}

export interface TicketExecutionSyncPayload {
  businessId: string;

  queueId: string;

  ticketId?: string;

  action: TicketExecutionSyncAction;

  requestId?: string;

  executionRevision?: number;

  replayed?: boolean;

  alreadyApplied?: boolean;
}

export interface TicketSyncOptions {
  refetchActive?: boolean;
}

export type TicketSyncStatus =
  | "synchronized"
  | "duplicate"
  | "unavailable"
  | "deferred"
  | "failed";

export interface TicketSyncResult {
  status: TicketSyncStatus;

  invalidatedQueries: number;
}
