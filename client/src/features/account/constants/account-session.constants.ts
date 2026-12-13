
export const ACCOUNT_SESSION_QUERY_KEYS = {
  all: ["account-sessions"] as const,

  list: (userId?: string) =>
    [
      "account-sessions",
      userId,
      "list",
    ] as const,
};

export const ACCOUNT_SESSION_CONFIG = {
  STALE_TIME: 15_000,

  REFETCH_INTERVAL: 30_000,
} as const;

export const DEVICE_TYPE_LABELS = {
  desktop: "Desktop",

  mobile: "Mobile",

  tablet: "Tablet",

  unknown: "Unknown device",
} as const;
