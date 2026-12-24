import type { SessionIdentity } from "../session/session.types";

export type QueueSyncEvent =
  | "queue.created"
  | "queue.updated"
  | "queue.status_changed"
  | "queue.archived"
  | "queue.restored";

export type ServiceSyncEvent =
  | "service.created"
  | "service.updated"
  | "service.deactivated"
  | "service.activated";

export type TicketSyncEvent =
  | "ticket.created"
  | "ticket.called"
  | "ticket.started"
  | "ticket.completed"
  | "ticket.skipped"
  | "ticket.requeued"
  | "ticket.cancelled";

export type BusinessSyncEvent =
  | QueueSyncEvent
  | ServiceSyncEvent
  | TicketSyncEvent;

export interface BusinessSyncPayload {
  businessId: string;

  event: BusinessSyncEvent;

  resourceId?: string;

  sessionIdentity?: SessionIdentity;
}

export interface BusinessSyncResult {
  synchronized: boolean;

  invalidatedQueries: number;

  refreshDeferred: boolean;
}

export interface BusinessSyncOptions {
  refetchActive?: boolean;
}
