import type { Socket } from "socket.io-client";

export interface RealtimeEvent<T = Record<string, unknown>> {
  eventId: string;
  version: number;
  occurredAt: string;
  data: T;
}

export interface QueueChangedData {
  businessId: string;
  queueId: string;
  action: string;
  ticketId?: string;
  executionRevision?: number;
}

export interface BusinessChangedData {
  businessId: string;
  resourceType: "queue" | "ticket" | "service";
  resourceId: string;
  action: string;
  queueId?: string;
  executionRevision?: number;
  requestId?: string;
}

export interface CustomerTicketChangedData {
  ticketId: string;
  queueId: string;
  action: string;
  executionRevision?: number;
}

export interface CustomerQueueChangedData {
  queueId: string;
  reason: "availability_changed" | "queue_updated";
  executionRevision?: number;
}

export interface ServerToClientEvents {
  "server:ready": (payload: { protocolVersion: number; connectedAt: string; authenticated: boolean; authType: "business" | "customer" }) => void;
  "server:shutdown": (payload: { reason: "server_shutdown"; occurredAt: string }) => void;
  "auth:revoked": (payload: { code: string; occurredAt: string }) => void;
  "notification:changed": (payload: { recipientType: "business" | "customer"; recipientId: string; notificationId?: string; occurredAt: string }) => void;
  "business:changed": (event: RealtimeEvent<BusinessChangedData>) => void;
  "queue:changed": (event: RealtimeEvent<QueueChangedData>) => void;
  "customer:queue:changed": (event: RealtimeEvent<CustomerQueueChangedData>) => void;
  "customer:ticket:changed": (event: RealtimeEvent<CustomerTicketChangedData>) => void;
}

export interface ClientToServerEvents {
  "server:ping": (acknowledgement: (response: { success: true; serverTime: string; protocolVersion: number }) => void) => void;
  "room:subscribe": (input: { scope: "queue_management"; queueId: string }, acknowledgement?: (result: { success: boolean; code?: string }) => void) => void;
  "room:unsubscribe": (input: { scope: "queue_management"; queueId: string }, acknowledgement?: (result: { success: boolean; code?: string }) => void) => void;
}

export type QueueLessSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

