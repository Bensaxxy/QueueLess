import type {
  BusinessTicket,
  QueueTicketStatistics,
} from "./queue-execution.types";

export type ExecutionAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET"
  | "REQUEUE_CUSTOMER";

export interface ExecutionActionPayload {
  requestId: string;

  expectedRevision: number;
}

export interface ExecutionActionResponse {
  action: ExecutionAction;

  ticket: BusinessTicket;

  statistics: QueueTicketStatistics;

  executionRevision: number;

  alreadyApplied: boolean;

  executedAt: string;

  requestId: string;

  replayed: boolean;
}

export interface ExecutionActionRequest {
  queueId: string;

  action: ExecutionAction;

  ticketId: string | null;

  payload: ExecutionActionPayload;
}

export interface ExecuteActionInput {
  action: ExecutionAction;

  ticket: BusinessTicket;
}

export interface ExecutionActionFeedback {
  type: "success" | "error" | "warning";

  title: string;

  message: string;
}

export interface ExecutionActionContext {
  businessId: string;

  queueId: string;

  executionRevision: number;

  canExecute: boolean;

  isOnline: boolean;
}
