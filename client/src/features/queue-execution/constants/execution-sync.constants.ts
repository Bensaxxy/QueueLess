export const EXECUTION_SYNC_CONFIG = {
  STORAGE_PREFIX: "queueless:execution:pending:v1",

  LOCK_PREFIX: "queueless:execution:lock:v1",

  CHANNEL_NAME: "queueless:execution:sync:v1",

  STORAGE_VERSION: 1,

  // Backend idempotency records are retained
  // for seven days. Stop automatic replay
  // before that retention period expires.

  MAX_RECOVERY_AGE_MS: 6 * 24 * 60 * 60 * 1000,

  FUTURE_TIMESTAMP_TOLERANCE_MS: 60_000,

  STALE_THRESHOLD_MS: 20_000,
} as const;

export const EXECUTION_SYNC_EVENTS = {
  REQUEST_SAVED: "REQUEST_SAVED",

  REQUEST_RESOLVED: "REQUEST_RESOLVED",

  QUEUE_CHANGED: "QUEUE_CHANGED",
} as const;
