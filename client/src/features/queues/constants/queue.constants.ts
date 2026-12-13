import type {
  QueueListParams,
  QueueSortField,
  QueueSortOrder,
} from "../types/queue.types";

export const QUEUE_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,

  DEFAULT_TICKET_PREFIX: "A",
  MAX_TICKET_PREFIX_LENGTH: 5,

  MIN_CAPACITY: 1,
  MAX_CAPACITY: 1000,
  DEFAULT_CAPACITY: 20,

  MAX_ASSIGNED_SERVICES: 50,

  PAGE_SIZE: 12,
  SEARCH_DEBOUNCE: 350,
} as const;

export const DEFAULT_QUEUE_PARAMS: QueueListParams = {
  page: 1,
  limit: QUEUE_CONFIG.PAGE_SIZE,
  search: "",
  status: "all",
  archive: "active",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const QUEUE_QUERY_KEYS = {
  all: ["queues"] as const,

  business: (businessId: string) => ["queues", businessId] as const,

  lists: (businessId: string) => ["queues", businessId, "list"] as const,

  list: (businessId: string, params: QueueListParams) =>
    ["queues", businessId, "list", params] as const,

  detail: (businessId: string, queueId: string) =>
    ["queues", businessId, "detail", queueId] as const,
};

export const QUEUE_SORT_OPTIONS: {
  label: string;
  sortBy: QueueSortField;
  sortOrder: QueueSortOrder;
}[] = [
  {
    label: "Recently created",
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  {
    label: "Oldest first",
    sortBy: "createdAt",
    sortOrder: "asc",
  },
  {
    label: "Name: A–Z",
    sortBy: "name",
    sortOrder: "asc",
  },
  {
    label: "Name: Z–A",
    sortBy: "name",
    sortOrder: "desc",
  },
  {
    label: "Most customers",
    sortBy: "activeTicketCount",
    sortOrder: "desc",
  },
  {
    label: "Recently updated",
    sortBy: "updatedAt",
    sortOrder: "desc",
  },
];

export const CAPACITY_PRESETS = [5, 10, 20, 30, 50, 100];

export const formatTicketCode = (prefix: string, number: number): string =>
  `${prefix}-${String(number).padStart(3, "0")}`;
