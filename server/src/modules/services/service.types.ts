import type {
  SERVICE_SORT_FIELDS,
  SERVICE_SORT_ORDERS,
  SERVICE_STATUS_FILTERS,
} from "./service.constants";

export type ServiceSortField = (typeof SERVICE_SORT_FIELDS)[number];

export type ServiceSortOrder = (typeof SERVICE_SORT_ORDERS)[number];

export type ServiceStatusFilter = (typeof SERVICE_STATUS_FILTERS)[number];

export interface PublicService {
  id: string;

  businessId: string;

  name: string;

  description: string | null;

  estimatedDuration: number;

  isActive: boolean;

  createdAt: Date;

  updatedAt: Date;
}

export interface ServicePagination {
  page: number;

  limit: number;

  totalItems: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

export interface ServiceSummary {
  total: number;

  active: number;

  inactive: number;
}

export interface ServiceListResponse {
  services: PublicService[];

  pagination: ServicePagination;

  summary: ServiceSummary;
}
