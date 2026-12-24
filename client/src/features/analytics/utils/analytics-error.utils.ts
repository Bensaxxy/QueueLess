import axios from "axios";

import {
  ANALYTICS_CONFIG,
  ANALYTICS_ERROR_CODES,
} from "../constants/analytics.constants";

// --------------------------------------------------
// Analytics API error response
// --------------------------------------------------

interface AnalyticsApiErrorResponse {
  success?: boolean;

  statusCode?: number;

  message?: string;

  code?: string;

  errors?: unknown[];
}

// --------------------------------------------------
// Analytics error categories
// --------------------------------------------------

export type AnalyticsErrorCategory =
  | "cancelled"
  | "offline"
  | "network"
  | "authentication"
  | "authorization"
  | "validation"
  | "not-found"
  | "rate-limit"
  | "timeout"
  | "server"
  | "unknown";

// --------------------------------------------------
// Normalized analytics error
// --------------------------------------------------

export interface AnalyticsErrorDetails {
  category: AnalyticsErrorCategory;

  title: string;

  message: string;

  statusCode: number | null;

  code: string | null;

  retryable: boolean;

  retryAfterMs: number | null;
}

// --------------------------------------------------
// Check browser connectivity
// --------------------------------------------------

export const isAnalyticsOffline = (): boolean => {
  return typeof navigator !== "undefined" && navigator.onLine === false;
};

// --------------------------------------------------
// Check request cancellation
// --------------------------------------------------

export const isAnalyticsRequestCancelled = (error: unknown): boolean => {
  return (
    axios.isCancel(error) ||
    (error instanceof Error && error.name === "AbortError")
  );
};

// --------------------------------------------------
// Extract Retry-After response header
// --------------------------------------------------

export const getAnalyticsRetryAfterMs = (error: unknown): number | null => {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const retryAfter = error.response?.headers?.["retry-after"];

  if (typeof retryAfter !== "string" && typeof retryAfter !== "number") {
    return null;
  }

  const value = String(retryAfter).trim();

  if (!value) {
    return null;
  }

  // Retry-After can contain a number of seconds.

  if (/^\d+$/.test(value)) {
    const milliseconds = Number(value) * 1000;

    return Number.isSafeInteger(milliseconds) ? milliseconds : null;
  }

  // Retry-After can also contain an HTTP date.

  const retryDate = Date.parse(value);

  if (Number.isNaN(retryDate)) {
    return null;
  }

  return Math.max(retryDate - Date.now(), 0);
};

// --------------------------------------------------
// Create normalized error details
// --------------------------------------------------

const createAnalyticsError = (
  category: AnalyticsErrorCategory,

  title: string,

  message: string,

  options: Partial<
    Pick<
      AnalyticsErrorDetails,
      "statusCode" | "code" | "retryable" | "retryAfterMs"
    >
  > = {},
): AnalyticsErrorDetails => ({
  category,

  title,

  message,

  statusCode: options.statusCode ?? null,

  code: options.code ?? null,

  retryable: options.retryable ?? false,

  retryAfterMs: options.retryAfterMs ?? null,
});

// --------------------------------------------------
// Normalize analytics errors
// --------------------------------------------------

export const getAnalyticsErrorDetails = (
  error: unknown,
): AnalyticsErrorDetails => {
  if (isAnalyticsRequestCancelled(error)) {
    return createAnalyticsError(
      "cancelled",

      "Request cancelled",

      "The analytics request was cancelled.",
    );
  }

  if (isAnalyticsOffline()) {
    return createAnalyticsError(
      "offline",

      "You are offline",

      "Reconnect to the internet to retrieve updated analytics.",

      {
        retryable: true,
      },
    );
  }

  if (!axios.isAxiosError<AnalyticsApiErrorResponse>(error)) {
    return createAnalyticsError(
      "unknown",

      "Unable to load analytics",

      "An unexpected error occurred while retrieving analytics.",
    );
  }

  const statusCode = error.response?.status ?? null;

  const responseData = error.response?.data;

  const code =
    typeof responseData?.code === "string" ? responseData.code : null;

  const serverMessage =
    typeof responseData?.message === "string" ? responseData.message : null;

  const options = {
    statusCode,

    code,
  };

  // Authentication failure.

  if (statusCode === 401) {
    return createAnalyticsError(
      "authentication",

      "Session expired",

      "Please sign in again to access your analytics.",

      options,
    );
  }

  // Authorization failure.

  if (statusCode === 403) {
    return createAnalyticsError(
      "authorization",

      "Access restricted",

      "You do not have permission to access these analytics.",

      options,
    );
  }

  // Resource not found.

  if (statusCode === 404) {
    return createAnalyticsError(
      "not-found",

      "Resource unavailable",

      serverMessage ??
        "The selected business, queue or service could not be found.",

      options,
    );
  }

  // Invalid reporting parameters.

  if (statusCode === 400 || statusCode === 422) {
    return createAnalyticsError(
      "validation",

      "Invalid analytics filters",

      serverMessage ??
        "Review your reporting dates and filters, then try again.",

      options,
    );
  }

  // Rate-limit protection.

  if (
    statusCode === 429 ||
    code === ANALYTICS_ERROR_CODES.RATE_LIMIT_EXCEEDED
  ) {
    return createAnalyticsError(
      "rate-limit",

      "Too many requests",

      "Please wait before requesting updated analytics.",

      {
        ...options,

        retryAfterMs:
          getAnalyticsRetryAfterMs(error) ??
          ANALYTICS_CONFIG.RATE_LIMIT_RETRY_DELAY_MS,
      },
    );
  }

  // Client or backend aggregation timeout.

  if (
    error.code === "ECONNABORTED" ||
    error.code === "ETIMEDOUT" ||
    statusCode === 408 ||
    statusCode === 504 ||
    code === ANALYTICS_ERROR_CODES.AGGREGATION_TIMEOUT
  ) {
    return createAnalyticsError(
      "timeout",

      "Analytics request timed out",

      "The report took longer than expected. Try again or select a shorter reporting period.",

      {
        ...options,

        retryable: true,
      },
    );
  }

  // Network failure.

  if (!error.response) {
    return createAnalyticsError(
      "network",

      "Connection problem",

      "Unable to connect to QueueLess. Check your internet connection and try again.",

      {
        ...options,

        retryable: true,
      },
    );
  }

  // Backend failure.

  if (statusCode !== null && statusCode >= 500) {
    return createAnalyticsError(
      "server",

      "Analytics temporarily unavailable",

      "We could not retrieve your analytics at the moment. Please try again shortly.",

      {
        ...options,

        retryable: true,
      },
    );
  }

  return createAnalyticsError(
    "unknown",

    "Unable to load analytics",

    "Something went wrong while retrieving your analytics.",

    options,
  );
};

// --------------------------------------------------
// Determine whether automatic retry is allowed
// --------------------------------------------------

export const shouldRetryAnalyticsQuery = (
  failureCount: number,

  error: unknown,
): boolean => {
  if (failureCount >= ANALYTICS_CONFIG.MAX_RETRY_ATTEMPTS) {
    return false;
  }

  const details = getAnalyticsErrorDetails(error);

  if (
    details.category === "cancelled" ||
    details.category === "rate-limit" ||
    details.category === "offline"
  ) {
    return false;
  }

  return details.retryable;
};

// --------------------------------------------------
// Calculate retry delay
// --------------------------------------------------

export const getAnalyticsRetryDelay = (
  attemptIndex: number,

  error: unknown,
): number => {
  const retryAfter = getAnalyticsRetryAfterMs(error);

  if (retryAfter !== null) {
    return retryAfter;
  }

  return Math.min(
    1000 * 2 ** attemptIndex,

    10_000,
  );
};
