import mongoose from "mongoose";

import { ApiError } from "../../utils/api-error";

import { ANALYTICS_ERROR_CODES } from "./analytics.constants";

import { AnalyticsUtilityError } from "./analytics.utils";

// --------------------------------------------------
// MongoDB execution timeout codes
// --------------------------------------------------

const MONGO_TIMEOUT_CODES = new Set([
  50, // MaxTimeMSExpired
  262, // ExceededTimeLimit
]);

// --------------------------------------------------
// Client-side analytics error codes
// --------------------------------------------------

const CLIENT_ANALYTICS_ERROR_CODES = new Set<string>([
  ANALYTICS_ERROR_CODES.INVALID_DATE_RANGE,

  ANALYTICS_ERROR_CODES.DATE_RANGE_TOO_LARGE,

  ANALYTICS_ERROR_CODES.INVALID_TIMEZONE,

  ANALYTICS_ERROR_CODES.INVALID_INTERVAL,

  ANALYTICS_ERROR_CODES.BUCKET_LIMIT_EXCEEDED,

  ANALYTICS_ERROR_CODES.INVALID_LIMIT,
]);

// --------------------------------------------------
// Detect MongoDB timeout errors
// --------------------------------------------------

export const isAnalyticsTimeoutError = (error: unknown): boolean => {
  if (error instanceof mongoose.mongo.MongoServerError) {
    return MONGO_TIMEOUT_CODES.has(Number(error.code));
  }

  if (!(error instanceof Error)) {
    return false;
  }

  return [
    "MongoNetworkTimeoutError",
    "MongoOperationTimeoutError",
    "MongoServerSelectionError",
  ].includes(error.name);
};

// --------------------------------------------------
// Create analytics timeout error
// --------------------------------------------------

export const createAnalyticsTimeoutError = () =>
  new ApiError(
    503,

    "Analytics processing took too long. Try selecting a shorter date range or try again later.",

    [],

    ANALYTICS_ERROR_CODES.AGGREGATION_TIMEOUT,
  );

// --------------------------------------------------
// Create analytics unavailable error
// --------------------------------------------------

export const createAnalyticsUnavailableError = () =>
  new ApiError(
    500,

    "Analytics could not be generated at this time.",

    [],

    ANALYTICS_ERROR_CODES.ANALYTICS_UNAVAILABLE,
  );

// --------------------------------------------------
// Normalize analytics errors
// --------------------------------------------------

export const normalizeAnalyticsError = (error: unknown): ApiError => {
  // Preserve existing authorization and API errors.

  if (error instanceof ApiError) {
    return error;
  }

  // Convert known utility errors into client errors.

  if (
    error instanceof AnalyticsUtilityError &&
    CLIENT_ANALYTICS_ERROR_CODES.has(error.code)
  ) {
    return new ApiError(
      400,

      error.message,

      [],

      error.code,
    );
  }

  // Handle database execution timeouts.

  if (isAnalyticsTimeoutError(error)) {
    return createAnalyticsTimeoutError();
  }

  // Log unexpected failures internally.

  console.error("[Analytics] Unexpected error:", error);

  // Do not expose internal database details.

  return createAnalyticsUnavailableError();
};

// --------------------------------------------------
// Execute an analytics operation safely
// --------------------------------------------------

export const executeAnalyticsOperation = async <T>(
  operation: () => Promise<T>,
): Promise<T> => {
  try {
    return await operation();
  } catch (error) {
    throw normalizeAnalyticsError(error);
  }
};
