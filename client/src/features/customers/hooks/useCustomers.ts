import {
  useQuery,
} from "@tanstack/react-query";

import axios from "axios";

import {
  getCustomers,
} from "../services/customers.service";

import {
  CUSTOMERS_CONFIG,
  CUSTOMER_QUERY_KEYS,
} from "../constants/customers.constants";

import type {
  CustomerListQuery,
} from "../types/customers.types";

export const isCustomerAccessDenied = (
  error: unknown,
): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  return [401, 403].includes(
    error.response?.status ?? 0,
  );
};

interface UseCustomersOptions {
  enabled?: boolean;
}

export const useCustomers = (
  businessId: string | null | undefined,

  query: CustomerListQuery,
  options: UseCustomersOptions = {},
) => {
  return useQuery({
    queryKey: CUSTOMER_QUERY_KEYS.list(
      businessId ?? "",
      query,
    ),

    queryFn: ({ signal }) =>
      getCustomers(
        query,
        signal,
      ),

    enabled: Boolean(businessId) && options.enabled !== false,

    staleTime:
      CUSTOMERS_CONFIG.STALE_TIME_MS,

    gcTime:
      CUSTOMERS_CONFIG.GC_TIME_MS,

    refetchInterval: (queryState) => {
      const error =
        queryState.state.error;

      if (isCustomerAccessDenied(error)) {
        return false;
      }

      if (
        axios.isAxiosError(error) &&
        error.response?.status === 429
      ) {
        return false;
      }

      return CUSTOMERS_CONFIG
        .REFETCH_INTERVAL_MS;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: false,

    refetchOnReconnect: (queryState) => {
      const error =
        queryState.state.error;

      return (
        !isCustomerAccessDenied(error) &&
        !(
          axios.isAxiosError(error) &&
          error.response?.status === 429
        )
      );
    },

    retry: (failureCount, error) => {
      if (failureCount >= 1) {
        return false;
      }

      if (axios.isCancel(error)) {
        return false;
      }

      if (!axios.isAxiosError(error)) {
        return false;
      }

      const status =
        error.response?.status;

      return (
        status === undefined ||
        status >= 500
      );
    },

    networkMode: "online",
  });
};
