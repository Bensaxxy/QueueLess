import { useQuery } from "@tanstack/react-query";

import { getExecutionCustomerRecords } from "../services/customer-records.service";

import {
  CUSTOMER_RECORDS_CONFIG,
  CUSTOMER_RECORDS_QUERY_KEYS,
} from "../constants/customer-records.constants";

import {
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

import type { CustomerRecordsParams } from "../types/customer-records.types";

export const useExecutionCustomerRecords = (
  businessId: string,
  queueId: string,
  params: CustomerRecordsParams,
  enabled = true,
) => {
  return useQuery({
    queryKey: CUSTOMER_RECORDS_QUERY_KEYS.list(businessId, queueId, params),

    queryFn: async ({ signal }) => {
      const result = await getExecutionCustomerRecords(queueId, params, signal);

      if (params.page > result.pagination.totalPages) {
        return getExecutionCustomerRecords(
          queueId,
          {
            ...params,
            page: Math.max(1, result.pagination.totalPages),
          },
          signal,
        );
      }

      return result;
    },

    enabled:
      enabled && isValidResourceId(businessId) && isValidResourceId(queueId),

    staleTime: 0,

    gcTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    refetchIntervalInBackground: false,

    refetchInterval: (query) => {
      if (query.state.error && isPermanentExecutionError(query.state.error)) {
        return false;
      }

      if (query.state.error) {
        return CUSTOMER_RECORDS_CONFIG.ERROR_POLLING_INTERVAL;
      }

      return CUSTOMER_RECORDS_CONFIG.POLLING_INTERVAL;
    },
  });
};
