export const PASSWORD_CONFIG = {
  MIN_LENGTH: 8,
  MAX_BYTES: 72,

  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000,
  RATE_LIMIT_MAX_REQUESTS: 5,
} as const;

export const PASSWORD_MESSAGES = {
  UPDATED: "Password updated successfully. Please sign in again.",

  INVALID_CURRENT_PASSWORD: "Your current password is incorrect.",

  PASSWORD_REUSED:
    "Your new password must be different from your current password.",

  PASSWORD_MISMATCH: "Passwords do not match.",

  ACCOUNT_NOT_FOUND: "Account could not be found.",

  ACCOUNT_INACTIVE: "Your account is currently inactive.",

  UPDATE_CONFLICT:
    "Your account credentials have recently changed. Please sign in again.",

  TOO_MANY_REQUESTS:
    "Too many password change attempts. Please try again later.",
} as const;

export const PASSWORD_ERROR_CODES = {
  INVALID_CURRENT_PASSWORD: "INVALID_CURRENT_PASSWORD",

  PASSWORD_REUSED: "PASSWORD_REUSED",

  UPDATE_CONFLICT: "PASSWORD_UPDATE_CONFLICT",
} as const;
