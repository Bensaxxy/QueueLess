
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

export type BusinessCategory =
  (typeof BUSINESS_CATEGORIES)[number];

export const BUSINESS_CATEGORY_LABELS: Record<
  BusinessCategory,
  string
> = {
  BARBERSHOP: "Barbershop",
  SALON: "Beauty salon",
  HEALTHCARE: "Healthcare",
  RESTAURANT: "Restaurant",
  RETAIL: "Retail",
  BANKING: "Banking and finance",
  GOVERNMENT: "Government services",
  AUTOMOTIVE: "Automotive",
  EDUCATION: "Education",
  OTHER: "Other",
};

export const BUSINESS_CONFIG = {
  DEFAULT_TIMEZONE: "Africa/Lagos",
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_ADDRESS_LENGTH: 300,
  MAX_PHONE_LENGTH: 30,
} as const;

export const BUSINESS_QUERY_KEYS = {
  all: ["business"] as const,

  me: () =>
    [...BUSINESS_QUERY_KEYS.all, "me"] as const,
};

export const BUSINESS_ERROR_CODES = {
  NOT_FOUND: "BUSINESS_NOT_FOUND",
  ALREADY_EXISTS: "BUSINESS_ALREADY_EXISTS",
  INACTIVE: "BUSINESS_INACTIVE",
} as const;

const fallbackTimezones = [
  "Africa/Lagos",
  "Africa/Accra",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];

export const getTimezones = (): string[] => {
  try {
    const timezones =
      Intl.supportedValuesOf("timeZone");

    return Array.from(
      new Set([
        BUSINESS_CONFIG.DEFAULT_TIMEZONE,
        "UTC",
        ...timezones,
      ])
    ).sort();
  } catch {
    return fallbackTimezones;
  }
};

export const getDefaultTimezone = (): string => {
  try {
    return (
      Intl.DateTimeFormat()
        .resolvedOptions()
        .timeZone ||
      BUSINESS_CONFIG.DEFAULT_TIMEZONE
    );
  } catch {
    return BUSINESS_CONFIG.DEFAULT_TIMEZONE;
  }
};
