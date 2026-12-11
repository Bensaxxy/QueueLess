
export const PASSWORD_RESET_CONFIG = {
  TOKEN_BYTES: 32,

  EXPIRES_IN_MINUTES: 15,

  TOKEN_LENGTH: 64,
} as const;

export const PASSWORD_RESET_MESSAGES = {
  REQUEST_SUCCESS:
    "If an account exists with this email address, password reset instructions will be sent.",

  RESET_SUCCESS:
    "Your password has been reset successfully. Please sign in with your new password.",

  INVALID_TOKEN:
    "This password reset link is invalid or has expired. Please request a new one.",

  PASSWORD_REUSE:
    "Your new password must be different from your current password.",

  SESSION_REVOCATION_REASON:
    "Password reset completed",
} as const;
