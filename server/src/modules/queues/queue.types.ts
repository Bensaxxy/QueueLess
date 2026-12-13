
import type { QueueStatus } from "../../types/enums";

export interface QueueServiceSummary {
  id: string;

  name: string;

  estimatedDuration: number;

  isActive: boolean;
}

export interface PublicQueue {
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
  queues: PublicQueue[];

  pagination: QueuePagination;

  summary: QueueSummary;
}
