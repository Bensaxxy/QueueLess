
import type {
  ServiceListParams,
  ServiceSortField,
  ServiceSortOrder,
} from "../types/service.types";

export const SERVICE_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MIN_DURATION: 1,
  MAX_DURATION: 1440,
  PAGE_SIZE: 12,
  SEARCH_DEBOUNCE: 350,
} as const;

export const DEFAULT_SERVICE_PARAMS: ServiceListParams = {
  page: 1,
  limit: SERVICE_CONFIG.PAGE_SIZE,
  search: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const SERVICE_QUERY_KEYS = {
  all: ["services"] as const,

  business: (businessId: string) =>
    ["services", businessId] as const,

  lists: (businessId: string) =>
    ["services", businessId, "list"] as const,

  list: (
    businessId: string,
    params: ServiceListParams
  ) =>
    [
      "services",
      businessId,
      "list",
      params,
    ] as const,

  detail: (
    businessId: string,
    serviceId: string
  ) =>
    [
      "services",
      businessId,
      "detail",
      serviceId,
    ] as const,
};

interface ServiceSortOption {
  label: string;
  value: string;
  sortBy: ServiceSortField;
  sortOrder: ServiceSortOrder;
}

export const SERVICE_SORT_OPTIONS: ServiceSortOption[] = [
  {
    label: "Most recent",
    value: "createdAt-desc",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  {
    label: "Oldest first",
    value: "createdAt-asc",
    sortBy: "createdAt",
    sortOrder: "asc",
  },
  {
    label: "Name: A–Z",
    value: "name-asc",
    sortBy: "name",
    sortOrder: "asc",
  },
  {
    label: "Name: Z–A",
    value: "name-desc",
    sortBy: "name",
    sortOrder: "desc",
  },
  {
    label: "Shortest duration",
    value: "estimatedDuration-asc",
    sortBy: "estimatedDuration",
    sortOrder: "asc",
  },
  {
    label: "Longest duration",
    value: "estimatedDuration-desc",
    sortBy: "estimatedDuration",
    sortOrder: "desc",
  },
  {
    label: "Recently updated",
    value: "updatedAt-desc",
    sortBy: "updatedAt",
    sortOrder: "desc",
  },
];

export const SERVICE_DURATION_PRESETS = [
  5,
  10,
  15,
  20,
  30,
  45,
  60,
  90,
  120,
] as const;

export const formatServiceDuration = (
  minutes: number
): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
};
