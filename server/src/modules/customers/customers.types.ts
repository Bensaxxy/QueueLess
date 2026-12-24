import type {
  CUSTOMER_TICKET_STATUSES,
  CUSTOMER_SORT_FIELDS,
  CUSTOMER_SORT_ORDERS,
} from "./customers.constants";

export type CustomerTicketStatus = (typeof CUSTOMER_TICKET_STATUSES)[number];

export type CustomerSortField = (typeof CUSTOMER_SORT_FIELDS)[number];

export type CustomerSortOrder = (typeof CUSTOMER_SORT_ORDERS)[number];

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

  joinedAt: Date;

  calledAt: Date | null;

  startedAt: Date | null;

  completedAt: Date | null;

  cancelledAt: Date | null;

  updatedAt: Date;
}

export interface CustomerPagination {
  page: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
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

export interface CustomerListResponse {
  customers: CustomerRecord[];

  pagination: CustomerPagination;

  summary: CustomerSummary;
}
