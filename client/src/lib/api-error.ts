import axios from "axios";

import type { ApiErrorResponse, ApiFieldError } from "../types/api.types";

export interface ParsedApiError {
  statusCode: number | null;

  message: string;

  errors: ApiFieldError[];
}

export const getApiError = (error: unknown): ParsedApiError => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (error.code === "ECONNABORTED") {
      return {
        statusCode: null,

        message: "The request took too long. Please try again.",

        errors: [],
      };
    }

    if (!error.response) {
      return {
        statusCode: null,

        message:
          "Unable to connect to QueueLess. Please check your connection and try again.",

        errors: [],
      };
    }

    const statusCode = error.response.status;

    const data = error.response.data;

    const fallbackMessages: Record<number, string> = {
      400: "Please check the information you entered.",

      401: "Authentication failed. Please sign in again.",

      403: "You do not have permission to perform this action.",

      404: "The requested resource could not be found.",

      409: "This information is already in use.",

      422: "Please check the information you entered.",

      429: "Too many requests. Please try again later.",

      500: "Something went wrong. Please try again.",

      503: "QueueLess is temporarily unavailable.",
    };

    const backendMessage =
      typeof data?.message === "string" ? data.message : undefined;

    const errors = Array.isArray(data?.errors)
      ? data.errors.filter((item) => item && typeof item.message === "string")
      : [];

    return {
      statusCode,

      message:
        statusCode >= 500
          ? (fallbackMessages[statusCode] ??
            "Something went wrong. Please try again.")
          : (backendMessage ??
            fallbackMessages[statusCode] ??
            "Unable to complete your request."),

      errors,
    };
  }

  return {
    statusCode: null,

    message: "An unexpected error occurred. Please try again.",

    errors: [],
  };
};
