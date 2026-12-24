export const BUSINESS_RESOURCES_CONFIG = {
  ENDPOINT: "/business/resources",

  STALE_TIME_MS: 60_000,

  GC_TIME_MS: 300_000,

  REQUEST_TIMEOUT_MS: 15_000,

  MAX_RETRY_ATTEMPTS: 1,
} as const;

export const BUSINESS_RESOURCE_QUERY_KEYS = {
  all: ["business-resources"] as const,

  business: (businessId: string) => ["business-resources", businessId] as const,

  catalogue: (businessId: string) =>
    ["business-resources", businessId, "catalogue"] as const,
};

export const BUSINESS_RESOURCE_LABELS = {
  queue: {
    singular: "Queue",

    plural: "Queues",

    all: "All queues",

    active: "Available queues",

    inactive: "Archived queues",

    inactiveSuffix: "Archived",
  },

  service: {
    singular: "Service",

    plural: "Services",

    all: "All services",

    active: "Active services",

    inactive: "Inactive services",

    inactiveSuffix: "Inactive",
  },
} as const;
