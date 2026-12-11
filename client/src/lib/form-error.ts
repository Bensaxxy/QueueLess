import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { getApiError } from "./api-error";

export const applyFormErrors = <T extends FieldValues>(
  error: unknown,

  setError: UseFormSetError<T>,

  allowedFields: readonly Path<T>[],
): boolean => {
  const apiError = getApiError(error);

  let hasFieldErrors = false;

  for (const fieldError of apiError.errors) {
    const field = fieldError.field;

    if (!field) {
      continue;
    }

    const matchedField = allowedFields.find(
      (allowedField) => allowedField === field,
    );

    if (!matchedField) {
      continue;
    }

    setError(matchedField, {
      type: "server",

      message: fieldError.message,
    });

    hasFieldErrors = true;
  }

  return hasFieldErrors;
};
