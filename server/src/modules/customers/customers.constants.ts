export const CUSTOMER_LIST_CONFIG = {
  DEFAULT_PAGE: 1,

  DEFAULT_LIMIT: 20,

  MAX_LIMIT: 100,

  MAX_PAGE: 10_000,

  MAX_SEARCH_LENGTH: 100,

  DEFAULT_SORT_BY: "joinedAt",

  DEFAULT_SORT_ORDER: "desc",

  QUERY_TIMEOUT_MS: 15_000,
} as const;

export const CUSTOMER_TICKET_STATUSES = [
  "WAITING",
  "CALLED",
  "IN_SERVICE",
  "COMPLETED",
  "SKIPPED",
  "CANCELLED",
] as const;

export const CUSTOMER_SORT_FIELDS = [
  "joinedAt",
  "updatedAt",
  "ticketNumber",
] as const;

export const CUSTOMER_SORT_ORDERS = [
  "asc",
  "desc",
] as const;