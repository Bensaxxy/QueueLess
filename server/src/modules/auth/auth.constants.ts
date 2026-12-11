export const AUTH_COOKIES = {
  ACCESS_TOKEN: "queueless_access_token",
  REFRESH_TOKEN: "queueless_refresh_token",
} as const;

export const JWT_CONFIG = {
  ISSUER: "queueless-api",
  AUDIENCE: "queueless-client",
  ALGORITHM: "HS256",
} as const;

export const AUTH_MESSAGES = {
  INVALID_CREDENTIALS: "Invalid email or password",

  UNAUTHORIZED: "Authentication is required",

  INVALID_ACCESS_TOKEN: "Invalid or expired access token",

  INVALID_REFRESH_TOKEN: "Invalid or expired refresh token",

  SESSION_EXPIRED: "Your session has expired",

  SESSION_REVOKED: "Your session is no longer active",

  ACCOUNT_DISABLED: "Your account has been disabled",

  FORBIDDEN: "You do not have permission to perform this action",
} as const;
