export const SERVICE_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,

  MAX_DESCRIPTION_LENGTH: 500,

  MIN_DURATION: 1,
  MAX_DURATION: 1440,

  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,

  MAX_SEARCH_LENGTH: 100,
} as const;

export const SERVICE_MESSAGES = {
  CREATED: "Service created successfully.",

  FETCHED: "Service retrieved successfully.",

  LIST_FETCHED: "Services retrieved successfully.",

  UPDATED: "Service updated successfully.",

  ACTIVATED: "Service activated successfully.",

  DEACTIVATED: "Service deactivated successfully.",

  NOT_FOUND: "Service not found.",

  ALREADY_EXISTS: "A service with this name already exists in your business.",

  BUSINESS_NOT_FOUND:
    "You need to set up your business before managing services.",

  BUSINESS_INACTIVE: "Your business is currently inactive.",

  INVALID_ID: "Invalid service ID.",
} as const;

export const SERVICE_SORT_FIELDS = [
  "name",
  "estimatedDuration",
  "createdAt",
  "updatedAt",
] as const;

export const SERVICE_SORT_ORDERS = ["asc", "desc"] as const;

export const SERVICE_STATUS_FILTERS = ["all", "active", "inactive"] as const;
