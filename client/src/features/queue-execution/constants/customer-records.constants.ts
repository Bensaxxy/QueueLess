import type {
  CustomerRecordsTab,
  CustomerRecordsParams,
  CustomerRecordsStatusFilter,
  CustomerRecordsSortField,
  CustomerRecordsSortOrder,
} from "../types/customer-records.types";

export const CUSTOMER_RECORDS_CONFIG = {
  PAGE_SIZE: 10,

  SEARCH_DEBOUNCE: 350,

  MAX_SEARCH_LENGTH: 100,

  MAX_PAGE: 10_000,

  POLLING_INTERVAL: 15_000,

  ERROR_POLLING_INTERVAL: 30_000,

  STALE_THRESHOLD: 45_000,
} as const;

export const CUSTOMER_RECORDS_TABS: {
  label: string;
  value: CustomerRecordsTab;
}[] = [
  {
    label: "Waiting",
    value: "waiting",
  },
  {
    label: "Active",
    value: "active",
  },
  {
    label: "History",
    value: "history",
  },
  {
    label: "All customers",
    value: "all",
  },
];

export const CUSTOMER_RECORDS_TAB_STATUS: Record<
  CustomerRecordsTab,
  CustomerRecordsStatusFilter
> = {
  waiting: "WAITING",

  active: "active",

  history: "history",

  all: "all",
};

export const CUSTOMER_RECORDS_STATUS_OPTIONS: Record<
  CustomerRecordsTab,
  {
    label: string;
    value: CustomerRecordsStatusFilter;
  }[]
> = {
  waiting: [
    {
      label: "Waiting",
      value: "WAITING",
    },
  ],

  active: [
    {
      label: "All active statuses",
      value: "active",
    },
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
  ],

  history: [
    {
      label: "All history statuses",
      value: "history",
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
  ],

  all: [
    {
      label: "All statuses",
      value: "all",
    },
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
  ],
};

export const CUSTOMER_RECORDS_SORT_OPTIONS: {
  label: string;
  sortBy: CustomerRecordsSortField;
  sortOrder: CustomerRecordsSortOrder;
}[] = [
  {
    label: "Queue order",
    sortBy: "queueOrder",
    sortOrder: "asc",
  },
  {
    label: "Recently joined",
    sortBy: "joinedAt",
    sortOrder: "desc",
  },
  {
    label: "Earliest joined",
    sortBy: "joinedAt",
    sortOrder: "asc",
  },
  {
    label: "Recently updated",
    sortBy: "updatedAt",
    sortOrder: "desc",
  },
  {
    label: "Ticket number: ascending",
    sortBy: "ticketNumber",
    sortOrder: "asc",
  },
  {
    label: "Ticket number: descending",
    sortBy: "ticketNumber",
    sortOrder: "desc",
  },
];

export const DEFAULT_CUSTOMER_RECORDS_PARAMS: CustomerRecordsParams = {
  page: 1,

  limit: CUSTOMER_RECORDS_CONFIG.PAGE_SIZE,

  search: "",

  status: "WAITING",

  sortBy: "queueOrder",

  sortOrder: "asc",
};

export const CUSTOMER_RECORDS_QUERY_KEYS = {
  all: ["queue-customer-records"] as const,

  business: (businessId: string) =>
    ["queue-customer-records", businessId] as const,

  queue: (businessId: string, queueId: string) =>
    ["queue-customer-records", businessId, queueId] as const,

  list: (businessId: string, queueId: string, params: CustomerRecordsParams) =>
    ["queue-customer-records", businessId, queueId, params] as const,
};
