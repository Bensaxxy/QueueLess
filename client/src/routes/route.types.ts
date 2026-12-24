import type { APP_ROUTES } from "./route.constants";

import type { CustomerTicketStatus } from "../features/customers/types/customers.types";

export type ApplicationRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES];

export type QueueManagementTab = "waiting" | "active" | "history" | "all";

export interface ResourceRouteFilters {
  queueId?: string | null;

  serviceId?: string | null;
}

export interface CustomerRouteFilters extends ResourceRouteFilters {
  status?: CustomerTicketStatus | null;
}

export interface QueueManagementRouteOptions {
  tab?: QueueManagementTab;
}

export interface QueueNavigationResource {
  id: string;

  status: string;

  isArchived: boolean;
}
