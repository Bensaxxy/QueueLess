export type TicketStatus =
  | "WAITING"
  | "CALLED"
  | "IN_SERVICE"
  | "COMPLETED"
  | "SKIPPED"
  | "CANCELLED";

export type CustomerQueueStatus = "OPEN" | "PAUSED" | "CLOSED";

export type QueueEstimationReason =
  | "AVAILABLE"
  | "QUEUE_PAUSED"
  | "QUEUE_CLOSED"
  | "QUEUE_UNAVAILABLE"
  | "TICKET_INACTIVE"
  | "TICKET_NOT_IN_QUEUE"
  | "SERVICE_OVERRUN"
  | "INCONSISTENT_QUEUE";

export interface QueueEstimation {
  position: number | null;

  peopleAhead: number | null;

  estimatedWaitMinutes: number | null;

  estimatedServiceStartAt: string | null;

  currentServiceRemainingMinutes: number | null;

  totalActiveCustomers: number;

  isEstimateAvailable: boolean;

  reason: QueueEstimationReason;

  calculatedAt: string;

  algorithmVersion: string;
}

export interface JoinQueuePayload {
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  emailNotifications: boolean;
  serviceId: string;
  requestId: string;
}

export type JoinQueueDetails = Omit<JoinQueuePayload, "requestId">;

export interface PublicTicket {
  id: string;
  ticketNumber: number;
  ticketCode: string;
  customerName: string;
  serviceName: string;
  estimatedServiceDuration: number;
  status: TicketStatus;
  joinedAt: string;
  queuedAt: string;
}

export interface CustomerTicket extends PublicTicket {
  calledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  skippedAt: string | null;
  cancelledAt: string | null;
  updatedAt: string;
  canCancel: boolean;
}

export interface TicketBusiness {
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface JoinQueueResponse {
  ticket: PublicTicket;

  business: TicketBusiness;

  queue: {
    name: string;
    slug: string;
  };

  alreadyCreated: boolean;
}

export interface CustomerTicketResponse {
  ticket: CustomerTicket;

  business: TicketBusiness & {
    address: string | null;
    timezone: string;
    isActive: boolean;
  };

  queue: {
    name: string;
    slug: string;
    status: CustomerQueueStatus;
    isActive: boolean;
  };

  estimation: QueueEstimation;
}

export interface CancelCustomerTicketResponse extends CustomerTicketResponse {
  alreadyCancelled: boolean;
}

export interface StoredTicket {
  ticketId: string;
  ticketCode: string;
  accessToken: string;
  businessSlug: string;
  queueSlug: string;
  createdAt: string;
}

export interface PendingJoinRequest {
  businessSlug: string;
  queueSlug: string;
  accessToken: string;
  payload: JoinQueuePayload;
  createdAt: string;
}

export interface CustomerServiceOption {
  id: string;
  name: string;
  estimatedDuration: number;
}
