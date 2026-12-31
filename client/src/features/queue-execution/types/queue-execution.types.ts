import type {
  QueueStatus,
  QueuePagination,
} from "../../queues/types/queue.types";

import type { TicketStatus } from "../../customer-tickets/types/customer-ticket.types";

export type { TicketStatus };

// --------------------------------------------------
// Ticket filtering and sorting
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
// Business ticket
// --------------------------------------------------

export interface BusinessTicket {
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

export type BusinessTicketResponse = BusinessTicket;

export interface ExecutionTicketDetailResponse {
  ticket: BusinessTicket;

  executionRevision: number;
}

// --------------------------------------------------
// Queue statistics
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
// Execution queue
// --------------------------------------------------

export interface ExecutionQueue {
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
// Execution overview
// --------------------------------------------------

export interface QueueExecutionOverview {
  queue: ExecutionQueue;

  statistics: QueueTicketStatistics;

  currentCustomer: BusinessTicket | null;

  nextCustomer: BusinessTicket | null;

  waitingCustomers: BusinessTicket[];

  permissions: QueueExecutionPermissions;

  generatedAt: string;
}

// --------------------------------------------------
// Ticket list
// --------------------------------------------------

export interface ExecutionTicketListParams {
  page: number;

  limit: number;

  search: string;

  status: ExecutionTicketFilter;

  sortBy: ExecutionTicketSort;

  sortOrder: ExecutionSortOrder;
}

export interface ExecutionTicketListResponse {
  tickets: BusinessTicket[];

  pagination: QueuePagination;

  executionRevision: number;
}

// --------------------------------------------------
// Execution actions
// --------------------------------------------------

export type QueueExecutionAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET"
  | "REQUEUE_CUSTOMER";

// --------------------------------------------------
// Execution request
// --------------------------------------------------

export interface QueueExecutionActionInput {
  requestId: string;

  expectedRevision: number;
}

export type QueueExecutionActionRequest =
  | {
      action: "CALL_NEXT";

      queueId: string;

      input: QueueExecutionActionInput;
    }
  | {
      action: Exclude<QueueExecutionAction, "CALL_NEXT">;

      queueId: string;

      ticketId: string;

      input: QueueExecutionActionInput;
    };

// --------------------------------------------------
// Execution response
// --------------------------------------------------

export interface QueueExecutionActionResponse {
  action: QueueExecutionAction;

  ticket: BusinessTicket;

  statistics: QueueTicketStatistics;

  executionRevision: number;

  alreadyApplied: boolean;

  executedAt: string;

  requestId: string;

  replayed: boolean;
}

// --------------------------------------------------
// Interface configuration
// --------------------------------------------------

export type ExecutionView = "waiting" | "history" | "all";

export interface ExecutionActionConfig {
  label: string;

  loadingLabel: string;

  title: string;

  description: string;

  requiresConfirmation: boolean;

  destructive: boolean;
}
