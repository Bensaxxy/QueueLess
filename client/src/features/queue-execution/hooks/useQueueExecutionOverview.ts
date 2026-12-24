import { useQuery } from "@tanstack/react-query";

import {
  EXECUTION_QUERY_KEYS,
  QUEUE_EXECUTION_CONFIG,
} from "../constants/queue-execution.constants";

import { getQueueExecutionOverview } from "../services/queue-execution.service";

import {
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

export const useQueueExecutionOverview = (
  businessId: string,

  queueId: string,

  enabled = true,
) => {
  return useQuery({
    queryKey: EXECUTION_QUERY_KEYS.overview(
      businessId,

      queueId,
    ),

    queryFn: ({ signal }) =>
      getQueueExecutionOverview(
        queueId,

        signal,
      ),

    enabled:
      enabled && isValidResourceId(businessId) && isValidResourceId(queueId),

    staleTime: QUEUE_EXECUTION_CONFIG.QUERY_STALE_TIME,

    retry: false,

    refetchInterval: (query) => {
      if (query.state.error) {
        if (isPermanentExecutionError(query.state.error)) {
          return false;
        }

        return QUEUE_EXECUTION_CONFIG.ERROR_POLLING_INTERVAL;
      }

      return QUEUE_EXECUTION_CONFIG.OVERVIEW_POLLING_INTERVAL;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: (query) =>
      !isPermanentExecutionError(query.state.error),

    refetchOnReconnect: (query) =>
      !isPermanentExecutionError(query.state.error),
  });
};
