export const SESSION_CONFIG = {
  CHANNEL_NAME: "queueless:auth-session",

  STORAGE_EVENT_KEY: "queueless:auth-session-event",

  MAX_EVENT_AGE_MS: 30_000,

  RECOVERY_STORAGE_PREFIX: "queueless:execution-recovery",
} as const;

export const SESSION_ERROR_CODES = {
  SESSION_ENDED: "SESSION_ENDED",

  SESSION_CHANGED: "SESSION_CHANGED",

  SESSION_UNAVAILABLE: "SESSION_UNAVAILABLE",
} as const;
