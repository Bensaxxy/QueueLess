
import type {
  BusinessCategory,
} from "../types/settings.types";

export const SETTINGS_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_EMAIL_LENGTH: 254,
  MAX_PHONE_LENGTH: 30,
  MAX_ADDRESS_LENGTH: 300,
  MAX_TIMEZONE_LENGTH: 100,
  DEFAULT_TIMEZONE: "Africa/Lagos",
} as const;

export const BUSINESS_CATEGORY_OPTIONS: {
  label: string;
  value: BusinessCategory;
}[] = [
  {
    label: "Barbershop",
    value: "BARBERSHOP",
  },
  {
    label: "Salon",
    value: "SALON",
  },
  {
    label: "Healthcare",
    value: "HEALTHCARE",
  },
  {
    label: "Restaurant",
    value: "RESTAURANT",
  },
  {
    label: "Retail",
    value: "RETAIL",
  },
  {
    label: "Banking",
    value: "BANKING",
  },
  {
    label: "Government",
    value: "GOVERNMENT",
  },
  {
    label: "Automotive",
    value: "AUTOMOTIVE",
  },
  {
    label: "Education",
    value: "EDUCATION",
  },
  {
    label: "Other",
    value: "OTHER",
  },
];

const FALLBACK_TIMEZONES = [
  "Africa/Lagos",
  "Africa/Accra",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Africa/Cairo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];

export const getTimezoneOptions = (
  currentTimezone?: string
): string[] => {
  let timezones = FALLBACK_TIMEZONES;

  try {
    if (
      typeof Intl.supportedValuesOf ===
      "function"
    ) {
      timezones =
        Intl.supportedValuesOf("timeZone");
    }
  } catch {
    timezones = FALLBACK_TIMEZONES;
  }

  return Array.from(
    new Set([
      ...timezones,
      "UTC",
      SETTINGS_CONFIG.DEFAULT_TIMEZONE,
      ...(currentTimezone
        ? [currentTimezone]
        : []),
    ])
  ).sort((a, b) => a.localeCompare(b));
};

export const getBusinessCategoryLabel = (
  category: BusinessCategory
): string => {
  return (
    BUSINESS_CATEGORY_OPTIONS.find(
      (option) => option.value === category
    )?.label ?? "Other"
  );
};

export const getBusinessInitials = (
  name: string
): string => {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase() || "QL"
  );
};
