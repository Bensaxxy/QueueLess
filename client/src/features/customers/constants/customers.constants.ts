import type {
  CustomerListQuery,
  CustomerTicketStatus,
} from "../types/customers.types";

export const CUSTOMERS_CONFIG = {
  DEFAULT_LIMIT: 20,

  SEARCH_DEBOUNCE_MS: 400,

  STALE_TIME_MS: 15_000,

  REFETCH_INTERVAL_MS: 30_000,

  GC_TIME_MS: 300_000,
} as const;

export const DEFAULT_CUSTOMER_QUERY = {
  page: 1,

  limit: CUSTOMERS_CONFIG.DEFAULT_LIMIT,

  sortBy: "joinedAt",

  sortOrder: "desc",
} satisfies CustomerListQuery;

export const CUSTOMER_QUERY_KEYS = {
  all: ["customers"] as const,

  business: (businessId: string) =>
    ["customers", businessId] as const,

  list: (
    businessId: string,

    query: CustomerListQuery,
  ) =>
    [
      "customers",
      businessId,
      "list",
      query,
    ] as const,
};

export const CUSTOMER_STATUS_OPTIONS = [
  {
    label: "Waiting",
    value: "WAITING",
  },
  {
    label: "Called",
    value: "CALLED",
  },
  {
    label: "In service",
    value: "IN_SERVICE",
  },
  {
    label: "Completed",
    value: "COMPLETED",
  },
  {
    label: "Skipped",
    value: "SKIPPED",
  },
  {
    label: "Cancelled",
    value: "CANCELLED",
  },
] as const satisfies readonly {
  label: string;

  value: CustomerTicketStatus;
}[];

export const CUSTOMER_PAGE_SIZES = [
  10,
  20,
  50,
  100,
] as const;

export const CUSTOMER_CARD_CLASS =
  "min-w-0 rounded-xl border border-gray-200 bg-white p-4  ";