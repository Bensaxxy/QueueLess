
export const EMAIL_VERIFICATION_CONFIG = {
  TOKEN_BYTES: 32,

  TOKEN_LENGTH: 64,

  EXPIRES_IN_HOURS: 24,

  RESEND_COOLDOWN_SECONDS: 60,
} as const;

export const EMAIL_VERIFICATION_MESSAGES = {
  EMAIL_SENT:
    "Verification email sent successfully. Please check your inbox.",

  VERIFIED:
    "Your email address has been verified successfully.",

  ALREADY_VERIFIED:
    "Your email address is already verified.",

  INVALID_TOKEN:
    "This verification link is invalid or has expired. Please request a new one.",

  RESEND_COOLDOWN:
    "Please wait before requesting another verification email.",

  DELIVERY_FAILED:
    "Unable to send the verification email. Please try again later.",
} as const;
