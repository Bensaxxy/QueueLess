import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  EXECUTION_QUERY_KEYS,
  QUEUE_EXECUTION_CONFIG,
} from "../constants/queue-execution.constants";

import { getQueueExecutionOverview } from "../services/queue-execution.service";

import {
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

import type { QueueExecutionOverview } from "../types/queue-execution.types";
import { useRealtimeConnection } from "../../../providers/RealtimeProvider";

export const useQueueExecutionOverview = (
  businessId: string,

  queueId: string,

  enabled = true,
) => {
  const queryClient = useQueryClient();
  const { isReady } = useRealtimeConnection();

  const queryKey = EXECUTION_QUERY_KEYS.overview(
    businessId,

    queueId,
  );

  return useQuery({
    queryKey,

    queryFn: async ({ signal }) => {
      const response = await getQueueExecutionOverview(
        queueId,

        signal,
      );

      const cached = queryClient.getQueryData<QueueExecutionOverview>(queryKey);

      if (
        response.queue.id !== queueId ||
        response.queue.businessId !== businessId ||
        !Number.isSafeInteger(response.queue.executionRevision) ||
        response.queue.executionRevision < 0
      ) {
        throw new Error("Invalid queue overview response.");
      }

      if (
        cached &&
        response.queue.executionRevision < cached.queue.executionRevision
      ) {
        // Reject rather than return cached data,
        // because returning cached data would
        // incorrectly renew its freshness time.

        throw new Error("An outdated queue overview response was received.");
      }

      return response;
    },

    enabled:
      enabled && isValidResourceId(businessId) && isValidResourceId(queueId),

    staleTime: QUEUE_EXECUTION_CONFIG.QUERY_STALE_TIME,

    gcTime: 0,

    retry: false,

    refetchInterval: (query) => {
      if (query.state.error) {
        if (isPermanentExecutionError(query.state.error)) {
          return false;
        }

        return QUEUE_EXECUTION_CONFIG.ERROR_POLLING_INTERVAL;
      }

      return isReady
        ? Math.max(QUEUE_EXECUTION_CONFIG.OVERVIEW_POLLING_INTERVAL, 60_000)
        : QUEUE_EXECUTION_CONFIG.OVERVIEW_POLLING_INTERVAL;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: (query) =>
      !isPermanentExecutionError(query.state.error),

    refetchOnReconnect: (query) =>
      !isPermanentExecutionError(query.state.error),
  });
};
