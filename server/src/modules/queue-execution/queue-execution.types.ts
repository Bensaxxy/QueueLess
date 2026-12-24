import type { QueueStatus, TicketStatus } from "../../types/enums";

export type ExecutionTicketFilter = "all" | "active" | "history" | TicketStatus;

export type ExecutionTicketSort =
  | "queueOrder"
  | "joinedAt"
  | "updatedAt"
  | "ticketNumber";

export type ExecutionSortOrder = "asc" | "desc";

export interface TicketActionPermissions {
  canCall: boolean;

  canStart: boolean;

  canComplete: boolean;

  canSkip: boolean;

  canCancel: boolean;

  canRequeue: boolean;
}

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

export interface QueueExecutionPermissions {
  canCallNext: boolean;

  canProcessTickets: boolean;

  hasActiveCustomer: boolean;

  hasWaitingCustomers: boolean;

  hasConsistentState: boolean;
}

export interface QueueExecutionOverview {
  queue: ExecutionQueueResponse;

  statistics: QueueTicketStatistics;

  currentCustomer: BusinessTicketResponse | null;

  nextCustomer: BusinessTicketResponse | null;

  waitingCustomers: BusinessTicketResponse[];

  permissions: QueueExecutionPermissions;

  generatedAt: string;
}

export interface ExecutionTicketPagination {
  page: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

export interface ExecutionTicketListResponse {
  tickets: BusinessTicketResponse[];

  pagination: ExecutionTicketPagination;

  executionRevision: number;
}

export interface ExecutionTicketDetailResponse {
  ticket: BusinessTicketResponse;

  executionRevision: number;
}

export interface ExecutionTicketListParams {
  page: number;

  limit: number;

  search: string;

  status: ExecutionTicketFilter;

  sortBy: ExecutionTicketSort;

  sortOrder: ExecutionSortOrder;
}

export type QueueExecutionAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET"
  | "REQUEUE_CUSTOMER";

export interface QueueExecutionActionInput {
  requestId: string;

  expectedRevision: number;
}

export interface QueueExecutionActionResponse {
  action: QueueExecutionAction;

  ticket: BusinessTicketResponse;

  statistics: QueueTicketStatistics;

  executionRevision: number;

  alreadyApplied: boolean;

  executedAt: string;
}

export interface IdempotentExecutionActionResponse extends QueueExecutionActionResponse {
  requestId: string;

  replayed: boolean;
}
