export const AUTH_COOKIES = {
  ACCESS_TOKEN: "queueless_access_token",
  REFRESH_TOKEN: "queueless_refresh_token",
} as const;

export const JWT_CONFIG = {
  ISSUER: "queueless-api",
  AUDIENCE: "queueless-client",
  ALGORITHM: "HS256",
} as const;

export const AUTH_ERROR_CODES = {
  EMAIL_NOT_VERIFIED: "EMAIL_NOT_VERIFIED",
} as const;

export const AUTH_MESSAGES = {
  INVALID_CREDENTIALS: "Invalid email or password",

  UNAUTHORIZED: "Authentication is required",

  INVALID_ACCESS_TOKEN: "Invalid or expired access token",

  INVALID_REFRESH_TOKEN: "Invalid or expired refresh token",

  REFRESH_TOKEN_REQUIRED: "Refresh token is required",

  REFRESH_TOKEN_REUSED:
    "Session security violation detected. Please log in again.",

  SESSION_NOT_FOUND: "Session could not be found",

  SESSION_EXPIRED: "Your session has expired. Please log in again.",

  SESSION_REVOKED: "Your session is no longer active. Please log in again.",

  ACCOUNT_DISABLED: "Your account has been disabled",

  FORBIDDEN: "You do not have permission to perform this action",

  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",

  REGISTRATION_SUCCESS:
    "Account created successfully. Please verify your email address before signing in.",
} as const;

export const SESSION_REVOCATION_REASONS = {
  LOGOUT: "User logged out",

  LOGOUT_ALL: "User logged out from all devices",

  TOKEN_REUSE: "Refresh token reuse detected",

  SESSION_EXPIRED: "Session expired",

  ACCOUNT_DISABLED: "User account disabled",

  ACCOUNT_NOT_FOUND: "User account no longer exists",

  EMAIL_NOT_VERIFIED: "User email address is not verified",
} as const;
