import type { BusinessTicket } from "./queue-execution.types";

export type CustomerRecordsTab = "waiting" | "active" | "history" | "all";

export type CustomerRecordStatus = BusinessTicket["status"];

export type CustomerRecordsStatusFilter =
  | "all"
  | "active"
  | "history"
  | CustomerRecordStatus;

export type CustomerRecordsSortField =
  | "queueOrder"
  | "joinedAt"
  | "updatedAt"
  | "ticketNumber";

export type CustomerRecordsSortOrder = "asc" | "desc";

export interface CustomerRecordsParams {
  page: number;
  limit: number;
  search: string;
  status: CustomerRecordsStatusFilter;
  sortBy: CustomerRecordsSortField;
  sortOrder: CustomerRecordsSortOrder;
}

export interface CustomerRecordsPagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CustomerRecordsResponse {
  tickets: BusinessTicket[];

  pagination: CustomerRecordsPagination;

  executionRevision: number;
}

export type CustomerRecordAction =
  | "CALL_NEXT"
  | "START_SERVICE"
  | "COMPLETE_SERVICE"
  | "SKIP_CUSTOMER"
  | "CANCEL_TICKET"
  | "REQUEUE_CUSTOMER";

export type CustomerRecordActionHandler = (
  action: CustomerRecordAction,
  ticket: BusinessTicket,
) => void;

export type CustomerRecordDetailsHandler = (
  ticket: BusinessTicket,
) => void;
