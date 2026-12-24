export type CustomerTicketStatus =
  | "WAITING"
  | "CALLED"
  | "IN_SERVICE"
  | "COMPLETED"
  | "SKIPPED"
  | "CANCELLED";

export type CustomerSortField =
  | "joinedAt"
  | "updatedAt"
  | "ticketNumber";

export type CustomerSortOrder =
  | "asc"
  | "desc";

export interface CustomerListQuery {
  page: number;

  limit: number;

  search?: string;

  queueId?: string;

  serviceId?: string;

  status?: CustomerTicketStatus;

  sortBy: CustomerSortField;

  sortOrder: CustomerSortOrder;
}

export interface CustomerResource {
  id: string;

  name: string;
}

export interface CustomerRecord {
  id: string;

  customerName: string | null;

  ticketNumber: string;

  status: CustomerTicketStatus;

  queue: CustomerResource | null;

  service: CustomerResource | null;

  joinedAt: string;

  calledAt: string | null;

  startedAt: string | null;

  completedAt: string | null;

  cancelledAt: string | null;

  updatedAt: string;
}

export interface CustomerSummary {
  totalTickets: number;

  waiting: number;

  called: number;

  inService: number;

  completed: number;

  skipped: number;

  cancelled: number;
}

export interface CustomerPagination {
  page: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

export interface CustomerListResponse {
  customers: CustomerRecord[];

  summary: CustomerSummary;

  pagination: CustomerPagination;
}

export interface CustomerResourceOption {
  id: string;

  name: string;
}