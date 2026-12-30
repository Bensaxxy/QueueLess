export const REALTIME_ROOM_CONFIG = {
  MAX_MANAGED_QUEUES_PER_SOCKET: 10,
  MAX_SUBSCRIPTION_REQUESTS_PER_MINUTE: 60,
  SUBSCRIPTION_WINDOW_MS: 60_000,
} as const;

export const REALTIME_ROOM_EVENTS = {
  SUBSCRIBE: "room:subscribe",
  UNSUBSCRIBE: "room:unsubscribe",
} as const;

export const REALTIME_ROOM_SCOPES = ["queue_management"] as const;
