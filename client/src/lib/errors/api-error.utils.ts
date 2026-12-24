import axios from "axios";

import type {
  ApiErrorCategory,
  ApiErrorDetails,
  ApiErrorResponse,
} from "./api-error.types";

interface ErrorOptions {
  statusCode?: number | null;

  code?: string | null;

  retryable?: boolean;

  retryAfterMs?: number | null;
}

const createErrorDetails = (
  category: ApiErrorCategory,

  title: string,

  message: string,

  options: ErrorOptions = {},
): ApiErrorDetails => ({
  category,

  title,

  message,

  statusCode: options.statusCode ?? null,

  code: options.code ?? null,

  retryable: options.retryable ?? false,

  retryAfterMs: options.retryAfterMs ?? null,
});

export const isBrowserOffline = (): boolean => {
  return typeof navigator !== "undefined" && navigator.onLine === false;
};

export const isApiRequestCancelled = (error: unknown): boolean => {
  return (
    axios.isCancel(error) ||
    (error instanceof Error &&
      (error.name === "AbortError" || error.name === "SessionEndedError"))
  );
};

export const getApiRetryAfterMs = (error: unknown): number | null => {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const header = error.response?.headers?.["retry-after"];

  if (typeof header !== "string" && typeof header !== "number") {
    return null;
  }

  const value = String(header).trim();

  if (/^\d+$/.test(value)) {
    const seconds = Number(value);

    return Number.isSafeInteger(seconds * 1000) ? seconds * 1000 : null;
  }

  const retryDate = Date.parse(value);

  if (!Number.isFinite(retryDate)) {
    return null;
  }

  const serverDate = Date.parse(String(error.response?.headers?.date ?? ""));

  const referenceTime = Number.isFinite(serverDate) ? serverDate : Date.now();

  return Math.max(0, retryDate - referenceTime);
};

export const isApiAccessDenied = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return status === 401 || status === 403;
};

export const getApiErrorDetails = (error: unknown): ApiErrorDetails => {
  if (isApiRequestCancelled(error)) {
    return createErrorDetails(
      "cancelled",

      "Request cancelled",

      "The request was cancelled.",
    );
  }

  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const status = error.response?.status ?? null;

    const responseCode = error.response?.data?.code;

    const code =
      typeof responseCode === "string" ? responseCode : (error.code ?? null);

    const options = {
      statusCode: status,

      code,
    };

    switch (status) {
      case 401:
        return createErrorDetails(
          "authentication",

          "Session unavailable",

          "Please sign in again to continue.",

          options,
        );

      case 403:
        return createErrorDetails(
          "authorization",

          "Access denied",

          "You do not have permission to access this resource.",

          options,
        );

      case 400:
      case 422:
        return createErrorDetails(
          "validation",

          "Invalid request",

          "Review the information provided and try again.",

          options,
        );

      case 404:
        return createErrorDetails(
          "not-found",

          "Resource unavailable",

          "The requested resource could not be found.",

          options,
        );

      case 409:
        return createErrorDetails(
          "conflict",

          "Information has changed",

          "Refresh the latest information before continuing.",

          options,
        );

      case 429:
        return createErrorDetails(
          "rate-limit",

          "Too many requests",

          "Please wait before requesting another update.",

          {
            ...options,

            retryable: true,

            retryAfterMs: getApiRetryAfterMs(error) ?? 60_000,
          },
        );

      case 408:
      case 504:
        return createErrorDetails(
          "timeout",

          "Request timed out",

          "The server took too long to respond.",

          {
            ...options,

            retryable: true,
          },
        );
    }

    if (status !== null && status >= 500) {
      return createErrorDetails(
        "server",

        "Something went wrong",

        "The server could not complete your request.",

        {
          ...options,

          retryable: true,
        },
      );
    }

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return createErrorDetails(
        "timeout",

        "Request timed out",

        "The request took too long to complete.",

        {
          ...options,

          retryable: true,
        },
      );
    }

    if (isBrowserOffline()) {
      return createErrorDetails(
        "offline",

        "No internet connection",

        "Reconnect to the internet to continue.",

        {
          ...options,

          retryable: true,
        },
      );
    }

    if (!error.response) {
      return createErrorDetails(
        "network",

        "Connection unavailable",

        "Unable to communicate with the server.",

        {
          ...options,

          retryable: true,
        },
      );
    }
  }

  if (isBrowserOffline()) {
    return createErrorDetails(
      "offline",

      "No internet connection",

      "Reconnect to the internet to continue.",

      {
        retryable: true,
      },
    );
  }

  return createErrorDetails(
    "unknown",

    "Something went wrong",

    "An unexpected error occurred.",
  );
};

export const shouldSuppressCachedData = (error: unknown): boolean => {
  const { category } = getApiErrorDetails(error);

  return (
    category === "authentication" ||
    category === "authorization" ||
    category === "not-found"
  );
};
