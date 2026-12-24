import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getExecutionCustomerRecords } from "../services/customer-records.service";

import {
  CUSTOMER_RECORDS_CONFIG,
  CUSTOMER_RECORDS_QUERY_KEYS,
} from "../constants/customer-records.constants";

import { EXECUTION_QUERY_KEYS } from "../constants/queue-execution.constants";

import {
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

import type { CustomerRecordsParams } from "../types/customer-records.types";

import type { QueueExecutionOverview } from "../types/queue-execution.types";

type CustomerRecordsResponse = Awaited<
  ReturnType<typeof getExecutionCustomerRecords>
>;

export const useExecutionCustomerRecords = (
  businessId: string,

  queueId: string,

  params: CustomerRecordsParams,

  enabled = true,
) => {
  const queryClient = useQueryClient();

  const queryKey = CUSTOMER_RECORDS_QUERY_KEYS.list(
    businessId,

    queueId,

    params,
  );

  return useQuery({
    queryKey,

    queryFn: async ({ signal }) => {
      const result = await getExecutionCustomerRecords(
        queueId,

        params,

        signal,
      );

      const cached =
        queryClient.getQueryData<CustomerRecordsResponse>(queryKey);

      const overview = queryClient.getQueryData<QueueExecutionOverview>(
        EXECUTION_QUERY_KEYS.overview(
          businessId,

          queueId,
        ),
      );

      if (
        !Number.isSafeInteger(result.executionRevision) ||
        result.executionRevision < 0
      ) {
        throw new Error("Invalid customer records revision.");
      }

      const minimumRevision = Math.max(
        cached?.executionRevision ?? 0,

        overview?.queue.executionRevision ?? 0,
      );

      if (result.executionRevision < minimumRevision) {
        throw new Error("Outdated customer records were received.");
      }

      return result;
    },

    enabled:
      enabled && isValidResourceId(businessId) && isValidResourceId(queueId),

    staleTime: 0,

    gcTime: 0,

    retry: false,

    refetchOnWindowFocus: (query) =>
      !isPermanentExecutionError(query.state.error),

    refetchOnReconnect: (query) =>
      !isPermanentExecutionError(query.state.error),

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
