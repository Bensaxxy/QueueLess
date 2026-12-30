import { useQuery } from "@tanstack/react-query";

import {
  EXECUTION_QUERY_KEYS,
  QUEUE_EXECUTION_CONFIG,
} from "../constants/queue-execution.constants";

import { getQueueTickets } from "../services/queue-execution.service";

import {
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

import type { ExecutionTicketListParams } from "../types/queue-execution.types";
import { useRealtimeConnection } from "../../../providers/RealtimeProvider";

export const useQueueTickets = (
  businessId: string,

  queueId: string,

  params: ExecutionTicketListParams,

  enabled = true,
) => {
  const { isReady } = useRealtimeConnection();
  return useQuery({
    queryKey: EXECUTION_QUERY_KEYS.list(
      businessId,

      queueId,

      params,
    ),

    queryFn: ({ signal }) =>
      getQueueTickets(
        queueId,

        params,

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

      return isReady
        ? Math.max(QUEUE_EXECUTION_CONFIG.TICKETS_POLLING_INTERVAL, 60_000)
        : QUEUE_EXECUTION_CONFIG.TICKETS_POLLING_INTERVAL;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: (query) =>
      !isPermanentExecutionError(query.state.error),

    refetchOnReconnect: (query) =>
      !isPermanentExecutionError(query.state.error),
  });
};
