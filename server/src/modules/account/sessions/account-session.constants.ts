export const ACCOUNT_SESSION_CONFIG = {
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000,

  RATE_LIMIT_MAX_REQUESTS: 30,
} as const;

export const ACCOUNT_SESSION_MESSAGES = {
  FETCHED: "Active sessions retrieved successfully.",

  REVOKED: "Session signed out successfully.",

  OTHERS_REVOKED: "All other sessions have been signed out.",

  NOT_FOUND: "The requested session could not be found or is no longer active.",

  CURRENT_SESSION:
    "Use the regular sign-out option to sign out of your current session.",

  INVALID_SESSION_ID: "Invalid session identifier.",

  TOO_MANY_REQUESTS:
    "Too many session management requests. Please try again later.",
} as const;

export const ACCOUNT_SESSION_ERROR_CODES = {
  NOT_FOUND: "SESSION_NOT_FOUND",

  CURRENT_SESSION: "CURRENT_SESSION_REVOCATION_NOT_ALLOWED",
} as const;
