import type {
  QUEUE_EVENT_ACTIONS,
  TICKET_EVENT_ACTIONS,
  SERVICE_EVENT_ACTIONS,
  TICKET_EXECUTION_EVENT_MAP,
} from "./realtime-event.constants";

export type QueueEventAction =
  (typeof QUEUE_EVENT_ACTIONS)[number];

export type TicketEventAction =
  (typeof TICKET_EVENT_ACTIONS)[number];

export type ServiceEventAction =
  (typeof SERVICE_EVENT_ACTIONS)[number];

export type RealtimeDomainAction =
  | QueueEventAction
  | TicketEventAction
  | ServiceEventAction;

export type TicketExecutionEventAction =
  keyof typeof TICKET_EXECUTION_EVENT_MAP;

export interface RealtimeEventEnvelope<T> {
  eventId: string;
  version: number;
  occurredAt: string;
  data: T;
}

// Business-wide events

export interface BusinessChangedData {
  businessId: string;
  resourceType: "queue" | "ticket" | "service";
  resourceId: string;
  action: RealtimeDomainAction;
  queueId?: string;
  executionRevision?: number;
  requestId?: string;
}

// Private queue management events

export interface QueueChangedData {
  businessId: string;
  queueId: string;
  action: QueueEventAction | TicketEventAction;
  ticketId?: string;
  executionRevision?: number;
}

// Customer-safe queue events

export interface CustomerQueueChangedData {
  queueId: string;
  reason: "availability_changed" | "queue_updated";
  executionRevision?: number;
}

// Private customer ticket events

export interface CustomerTicketChangedData {
  ticketId: string;
  queueId: string;
  action: TicketEventAction;
  executionRevision?: number;
}

// Event envelopes

export type BusinessChangedEvent =
  RealtimeEventEnvelope<BusinessChangedData>;

export type QueueChangedEvent =
  RealtimeEventEnvelope<QueueChangedData>;

export type CustomerQueueChangedEvent =
  RealtimeEventEnvelope<CustomerQueueChangedData>;

export type CustomerTicketChangedEvent =
  RealtimeEventEnvelope<CustomerTicketChangedData>;

// Publisher inputs

export interface QueueEventInput {
  businessId: string;
  queueId: string;
  action: QueueEventAction;
  executionRevision?: number;
  requestId?: string;
}

export interface TicketEventInput {
  businessId: string;
  queueId: string;
  ticketId: string;
  action: TicketEventAction;
  executionRevision?: number;
  requestId?: string;
  replayed?: boolean;
  alreadyApplied?: boolean;
}

export interface TicketExecutionEventInput
  extends Omit<TicketEventInput, "action"> {
  action: TicketExecutionEventAction;
}

export interface ServiceEventInput {
  businessId: string;
  serviceId: string;
  action: ServiceEventAction;
  requestId?: string;
}

// Publishing results

export type RealtimePublishStatus =
  | "published"
  | "duplicate"
  | "skipped"
  | "unavailable"
  | "failed";

export interface RealtimePublishResult {
  status: RealtimePublishStatus;
  eventId: string | null;
  targetCount: number;
}
