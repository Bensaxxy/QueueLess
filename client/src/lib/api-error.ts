import axios from "axios";

import type {
  ApiErrorResponse,
  ApiFieldError,
} from "../types/api.types";

export interface NormalizedApiError {
  statusCode: number | null;
  message: string;
  code?: string;
  errors: ApiFieldError[];
}

export const getApiError = (
  error: unknown
): NormalizedApiError => {
  if (
    axios.isAxiosError<ApiErrorResponse>(
      error
    )
  ) {
    const response = error.response;

    if (!response) {
      if (
        error.code === "ECONNABORTED" ||
        error.code === "ETIMEDOUT"
      ) {
        return {
          statusCode: null,
          message:
            "The request timed out. Please try again.",
          errors: [],
        };
      }

      return {
        statusCode: null,
        message:
          "Unable to connect to the server. Please check your internet connection.",
        errors: [],
      };
    }

    const statusCode = response.status;

    const data = response.data;

    if (statusCode >= 500) {
      return {
        statusCode,
        message:
          "Something went wrong on our end. Please try again later.",
        errors: [],
      };
    }

    return {
      statusCode,

      message:
        typeof data?.message === "string"
          ? data.message
          : "Something went wrong. Please try again.",

      code: data?.code,

      errors: Array.isArray(data?.errors)
        ? data.errors
        : [],
    };
  }

  return {
    statusCode: null,

    message:
      "An unexpected error occurred. Please try again.",

    errors: [],
  };
};