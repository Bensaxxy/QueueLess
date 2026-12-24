import { shouldSuppressCachedData } from "../lib/errors/api-error.utils";

interface AccessibleQueryState<T> {
  data: T | undefined;

  error: unknown;
}

export const useAccessibleQueryData = <T>(
  query: AccessibleQueryState<T>,
) => {
  const isAccessUnavailable = shouldSuppressCachedData(query.error);

  return {
    data: isAccessUnavailable ? undefined : query.data,

    isAccessUnavailable,

    hasAccessibleData: !isAccessUnavailable && query.data !== undefined,
  };
};
