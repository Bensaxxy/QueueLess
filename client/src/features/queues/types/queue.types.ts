export type QueueStatus = "OPEN" | "PAUSED" | "CLOSED";

export type QueueStatusFilter = "all" | QueueStatus;

export type QueueArchiveFilter = "active" | "archived" | "all";

export type QueueSortField =
  | "name"
  | "createdAt"
  | "updatedAt"
  | "activeTicketCount";

export type QueueSortOrder = "asc" | "desc";

export interface QueueServiceSummary {
  id: string;
  name: string;
  estimatedDuration: number;
  isActive: boolean;
}

export interface Queue {
  id: string;
  businessId: string;
  name: string;
  slug: string;
  description: string | null;

  serviceIds: string[];
  services: QueueServiceSummary[];

  ticketPrefix: string;
  status: QueueStatus;

  maxCapacity: number | null;
  activeTicketCount: number;
  availableCapacity: number | null;

  isFull: boolean;
  isActive: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface CreateQueuePayload {
  name: string;
  description?: string | null;
  serviceIds: string[];
  ticketPrefix: string;
  maxCapacity: number | null;
}

export type UpdateQueuePayload = Partial<CreateQueuePayload>;

export interface QueueListParams {
  page: number;
  limit: number;
  search: string;
  status: QueueStatusFilter;
  archive: QueueArchiveFilter;
  sortBy: QueueSortField;
  sortOrder: QueueSortOrder;
}

export interface QueuePagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface QueueSummary {
  total: number;
  open: number;
  paused: number;
  closed: number;
  archived: number;
}

export interface QueueListResponse {
  queues: Queue[];
  pagination: QueuePagination;
  summary: QueueSummary;
}

export type QueueAction = "open" | "pause" | "close" | "archive" | "restore";
