import type { Types } from "mongoose";

import type { QueueStatus, TicketStatus } from "../../types/enums";

// --------------------------------------------------
// Ticket filters and sorting
// --------------------------------------------------

export type ExecutionTicketFilter = "all" | "active" | "history" | TicketStatus;

export type ExecutionTicketSort =
  | "queueOrder"
  | "joinedAt"
  | "updatedAt"
  | "ticketNumber";

export type ExecutionSortOrder = "asc" | "desc";

// --------------------------------------------------
// Ticket action permissions
// --------------------------------------------------

export interface TicketActionPermissions {
  canCall: boolean;

  canStart: boolean;

  canComplete: boolean;

  canSkip: boolean;

  canCancel: boolean;

  canRequeue: boolean;
}

// --------------------------------------------------
// Internal ticket analytics projection
// --------------------------------------------------

export interface ExecutionTicketAnalyticsRecord {
  _id: Types.ObjectId;

  businessId: Types.ObjectId;

  queueId: Types.ObjectId;

  serviceId: Types.ObjectId;

  serviceName: string;

  estimatedServiceDuration: number;

  status: TicketStatus;

  joinedAt: Date;

  queuedAt: Date;

  calledAt?: Date | null;

  startedAt?: Date | null;

  completedAt?: Date | null;

  skippedAt?: Date | null;

  cancelledAt?: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

// --------------------------------------------------
// Business ticket response
// --------------------------------------------------

export interface BusinessTicketResponse {
  id: string;

  businessId: string;

  queueId: string;

  serviceId: string;

  ticketNumber: number;

  ticketCode: string;

  customerName: string;

  customerEmail: string | null;

  customerPhone: string | null;

  serviceName: string;

  estimatedServiceDuration: number;

  status: TicketStatus;

  joinedAt: string;

  queuedAt: string;

  calledAt: string | null;

  startedAt: string | null;

  completedAt: string | null;

  skippedAt: string | null;

  cancelledAt: string | null;

  createdAt: string;

  updatedAt: string;

  actions: TicketActionPermissions;
}

// --------------------------------------------------
// Queue ticket statistics
// --------------------------------------------------

export interface QueueTicketStatistics {
  total: number;

  waiting: number;

  called: number;

  inService: number;

  completed: number;

  skipped: number;

  cancelled: number;

  active: number;
}

// --------------------------------------------------
// Execution queue response
// --------------------------------------------------

export interface ExecutionQueueResponse {
  id: string;

  businessId: string;

  name: string;

  slug: string;

  status: QueueStatus;

  ticketPrefix: string;

  isActive: boolean;

  maxCapacity: number | null;

  activeTicketCount: number;

  availableCapacity: number | null;

  isFull: boolean;

  executionRevision: number;
}

// --------------------------------------------------
// Queue execution permissions
// --------------------------------------------------

export interface QueueExecutionPermissions {
  canCallNext: boolean;

  canExecuteActions: boolean;

  canProcessTickets: boolean;

  hasActiveCustomer: boolean;

  hasWaitingCustomers: boolean;

  hasConsistentState: boolean;
}

// --------------------------------------------------
// Queue execution overview
// --------------------------------------------------

export interface QueueExecutionOverview {
  queue: ExecutionQueueResponse;

  statistics: QueueTicketStatistics;

  currentCustomer: BusinessTicketResponse | null;

  nextCustomer: BusinessTicketResponse | null;

  waitingCustomers: BusinessTicketResponse[];

  permissions: QueueExecutionPermissions;

  generatedAt: string;
}

// --------------------------------------------------
// Ticket pagination
// --------------------------------------------------

export interface ExecutionTicketPagination {
  page: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

// --------------------------------------------------
// Ticket list response
// --------------------------------------------------

export interface ExecutionTicketListResponse {
  tickets: BusinessTicketResponse[];

  pagination: ExecutionTicketPagination;

  executionRevision: number;
}

// --------------------------------------------------
// Ticket detail response
// --------------------------------------------------

export interface ExecutionTicketDetailResponse {
  ticket: BusinessTicketResponse;

  executionRevision: number;
}

// --------------------------------------------------
// Ticket list parameters
// --------------------------------------------------

export interface ExecutionTicketListParams {
  page: number;

  limit: number;

  search: string;

  status: ExecutionTicketFilter;

  sortBy: ExecutionTicketSort;

  sortOrder: ExecutionSortOrder;
}

// --------------------------------------------------
// Queue execution actions
// --------------------------------------------------

export type QueueExecutionAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET"
  | "REQUEUE_CUSTOMER";

// --------------------------------------------------
// Execution action input
// --------------------------------------------------

export interface QueueExecutionActionInput {
  requestId: string;

  expectedRevision: number;
}

// --------------------------------------------------
// Execution action response
// --------------------------------------------------

export interface QueueExecutionActionResponse {
  action: QueueExecutionAction;

  ticket: BusinessTicketResponse;

  statistics: QueueTicketStatistics;

  executionRevision: number;

  alreadyApplied: boolean;

  executedAt: string;
}

// --------------------------------------------------
// Idempotent execution action response
// --------------------------------------------------

export interface IdempotentExecutionActionResponse extends QueueExecutionActionResponse {
  requestId: string;

  replayed: boolean;
}
