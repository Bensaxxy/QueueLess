import { APP_ROUTES, ROUTE_SEARCH_PARAMS } from "./route.constants";

import type {
  ResourceRouteFilters,
  CustomerRouteFilters,
  QueueManagementRouteOptions,
  QueueNavigationResource,
} from "./route.types";

type RouteQueryValue = string | number | boolean | null | undefined;

export const isValidRouteResourceId = (value: unknown): value is string => {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
};

export const normalizeRouteResourceId = (value: unknown): string | null => {
  if (!isValidRouteResourceId(value)) {
    return null;
  }

  return value.toLowerCase();
};

export const buildRouteWithQuery = (
  pathname: string,

  query: Record<string, RouteQueryValue>,
): string => {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    params.set(key, String(value));
  });

  const search = params.toString();

  return search ? `${pathname}?${search}` : pathname;
};

export const buildPublicQueueRoute = (
  businessSlug: string,

  queueSlug: string,
): string => {
  return [
    "/join",

    encodeURIComponent(businessSlug),

    encodeURIComponent(queueSlug),
  ].join("/");
};

export const buildCustomerTicketRoute = (ticketId: string): string => {
  return `/ticket/${encodeURIComponent(ticketId)}`;
};

export const buildQueueManagementRoute = (
  queueId: string,

  options: QueueManagementRouteOptions = {},
): string => {
  const pathname = `${APP_ROUTES.QUEUES}/${encodeURIComponent(queueId)}/manage`;

  return buildRouteWithQuery(pathname, {
    [ROUTE_SEARCH_PARAMS.TAB]: options.tab,
  });
};

export const buildCustomersRoute = (
  filters: CustomerRouteFilters = {},
): string => {
  return buildRouteWithQuery(APP_ROUTES.CUSTOMERS, {
    [ROUTE_SEARCH_PARAMS.QUEUE_ID]: normalizeRouteResourceId(filters.queueId),

    [ROUTE_SEARCH_PARAMS.SERVICE_ID]: normalizeRouteResourceId(
      filters.serviceId,
    ),

    [ROUTE_SEARCH_PARAMS.STATUS]: filters.status,
  });
};

export const buildAnalyticsRoute = (
  filters: ResourceRouteFilters = {},
): string => {
  return buildRouteWithQuery(APP_ROUTES.ANALYTICS, {
    [ROUTE_SEARCH_PARAMS.QUEUE_ID]: normalizeRouteResourceId(filters.queueId),

    [ROUTE_SEARCH_PARAMS.SERVICE_ID]: normalizeRouteResourceId(
      filters.serviceId,
    ),
  });
};

export const resolveQueueManagementRoute = (
  queue: QueueNavigationResource,
): string => {
  const status = queue.status.toUpperCase();

  if (queue.isArchived) {
    return buildQueueManagementRoute(queue.id, {
      tab: "history",
    });
  }

  if (status === "CLOSED") {
    return buildQueueManagementRoute(queue.id, {
      tab: "all",
    });
  }

  return buildQueueManagementRoute(queue.id);
};

export const getQueueManagementLabel = (
  queue: QueueNavigationResource,
): string => {
  if (queue.isArchived) {
    return "View history";
  }

  if (queue.status.toUpperCase() === "CLOSED") {
    return "View customers";
  }

  return "Manage queue";
};
