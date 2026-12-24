import type { BusinessTicket } from "./queue-execution.types";

import type { ExecutionAction } from "./execution-actions.types";

export type ConfirmableExecutionAction = Extract<
  ExecutionAction,
  "COMPLETE_SERVICE" | "SKIP_CUSTOMER" | "CANCEL_TICKET" | "REQUEUE_CUSTOMER"
>;

export interface ExecutionConfirmationRequest {
  action: ConfirmableExecutionAction;

  ticket: BusinessTicket;

  expectedRevision: number;
}

export interface ExecutionConfirmationConfig {
  title: string;

  description: string;

  consequence: string;

  confirmLabel: string;

  pendingLabel: string;

  destructive: boolean;
}

export interface SelectedCustomerDetails {
  businessId: string;

  queueId: string;

  ticketId: string;
}
