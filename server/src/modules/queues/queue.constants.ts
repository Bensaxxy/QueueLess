export const QUEUE_CONFIG = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 500,
  MAX_SLUG_LENGTH: 120,

  DEFAULT_TICKET_PREFIX: "A",
  MAX_TICKET_PREFIX_LENGTH: 5,

  MIN_CAPACITY: 1,
  MAX_CAPACITY: 1000,

  MAX_ASSIGNED_SERVICES: 50,

  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  MAX_SEARCH_LENGTH: 100,

  SLUG_GENERATION_ATTEMPTS: 5,
} as const;

export const QUEUE_MESSAGES = {
  CREATED: "Queue created successfully.",

  FETCHED: "Queue retrieved successfully.",

  LIST_FETCHED: "Queues retrieved successfully.",

  UPDATED: "Queue updated successfully.",

  OPENED: "Queue opened successfully.",

  PAUSED: "Queue paused successfully.",

  CLOSED: "Queue closed successfully.",

  ARCHIVED: "Queue archived successfully.",

  RESTORED: "Queue restored successfully.",

  NOT_FOUND: "Queue could not be found.",

  BUSINESS_NOT_FOUND: "Business could not be found.",

  BUSINESS_INACTIVE: "Your business is currently inactive.",

  INVALID_SERVICES:
    "One or more selected services are unavailable or do not belong to your business.",

  SERVICES_REQUIRED:
    "Assign at least one active service before opening this queue.",

  ARCHIVED_QUEUE: "Restore this queue before making changes.",

  ACTIVE_TICKETS:
    "This queue still has active tickets. Complete or cancel them before closing the queue.",

  CLOSE_BEFORE_ARCHIVING: "Close this queue before archiving it.",

  CAPACITY_TOO_LOW:
    "Queue capacity cannot be lower than the current number of active tickets.",

  PREFIX_LOCKED:
    "The ticket prefix cannot be changed after tickets have been issued.",

  SLUG_GENERATION_FAILED:
    "Unable to generate a unique queue link. Please try again.",

  INVALID_ID: "Invalid queue identifier.",

  UPDATE_CONFLICT: "The queue has recently changed. Refresh and try again.",
} as const;

export const QUEUE_ERROR_CODES = {
  NOT_FOUND: "QUEUE_NOT_FOUND",
  INVALID_SERVICES: "INVALID_QUEUE_SERVICES",
  SERVICES_REQUIRED: "QUEUE_SERVICES_REQUIRED",
  ARCHIVED: "QUEUE_ARCHIVED",
  ACTIVE_TICKETS: "QUEUE_HAS_ACTIVE_TICKETS",
  CAPACITY_TOO_LOW: "QUEUE_CAPACITY_TOO_LOW",
  PREFIX_LOCKED: "QUEUE_PREFIX_LOCKED",
  UPDATE_CONFLICT: "QUEUE_UPDATE_CONFLICT",
} as const;

export const QUEUE_SORT_FIELDS = [
  "name",
  "createdAt",
  "updatedAt",
  "activeTicketCount",
] as const;

export const QUEUE_SORT_ORDERS = ["asc", "desc"] as const;

export const QUEUE_STATUS_FILTERS = [
  "all",
  "OPEN",
  "PAUSED",
  "CLOSED",
] as const;

export const QUEUE_ARCHIVE_FILTERS = ["active", "archived", "all"] as const;
