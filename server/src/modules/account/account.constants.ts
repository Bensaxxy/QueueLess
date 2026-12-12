export const ACCOUNT_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 50,
} as const;

export const ACCOUNT_MESSAGES = {
  PROFILE_FETCHED: "Account profile retrieved successfully.",

  PROFILE_UPDATED: "Personal profile updated successfully.",

  ACCOUNT_NOT_FOUND: "Account could not be found.",

  ACCOUNT_INACTIVE: "Your account is currently inactive.",

  EMAIL_NOT_VERIFIED: "Please verify your email address.",
} as const;
