export const BUSINESS_CATEGORIES = [
  "BARBERSHOP",
  "SALON",
  "HEALTHCARE",
  "RESTAURANT",
  "RETAIL",
  "BANKING",
  "GOVERNMENT",
  "AUTOMOTIVE",
  "EDUCATION",
  "OTHER",
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];

export const BUSINESS_CONFIG = {
  DEFAULT_TIMEZONE: "Africa/Lagos",

  MIN_NAME_LENGTH: 2,

  MAX_NAME_LENGTH: 100,

  MAX_DESCRIPTION_LENGTH: 500,

  MAX_ADDRESS_LENGTH: 300,

  MAX_PHONE_LENGTH: 30,

  MAX_SLUG_LENGTH: 120,
} as const;

export const BUSINESS_MESSAGES = {
  CREATED: "Business created successfully.",

  FETCHED: "Business retrieved successfully.",

  UPDATED: "Business updated successfully.",

  NOT_FOUND: "You have not set up a business yet.",

  ALREADY_EXISTS: "You already have a registered business.",

  INACTIVE: "Your business is currently inactive.",

  INVALID_TIMEZONE: "Please provide a valid timezone.",

  SLUG_GENERATION_FAILED:
    "Unable to generate a unique business identifier. Please try again.",
} as const;

export const BUSINESS_ERROR_CODES = {
  NOT_FOUND: "BUSINESS_NOT_FOUND",

  ALREADY_EXISTS: "BUSINESS_ALREADY_EXISTS",

  INACTIVE: "BUSINESS_INACTIVE",
} as const;
