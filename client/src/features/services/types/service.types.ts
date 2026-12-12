
export interface Service {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  estimatedDuration: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServicePayload {
  name: string;
  description?: string | null;
  estimatedDuration: number;
  isActive?: boolean;
}

export type UpdateServicePayload = Partial<
  Pick<
    CreateServicePayload,
    "name" | "description" | "estimatedDuration"
  >
>;

export interface UpdateServiceStatusPayload {
  isActive: boolean;
}

export type ServiceStatusFilter =
  | "all"
  | "active"
  | "inactive";

export type ServiceSortField =
  | "name"
  | "estimatedDuration"
  | "createdAt"
  | "updatedAt";

export type ServiceSortOrder =
  | "asc"
  | "desc";

export interface ServiceListParams {
  page: number;
  limit: number;
  search: string;
  status: ServiceStatusFilter;
  sortBy: ServiceSortField;
  sortOrder: ServiceSortOrder;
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
  services: Service[];
  pagination: ServicePagination;
  summary: ServiceSummary;
}
