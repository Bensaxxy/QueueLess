import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  EXECUTION_QUERY_KEYS,
  QUEUE_EXECUTION_CONFIG,
} from "../constants/queue-execution.constants";

import { getQueueTicketById } from "../services/queue-execution.service";

import {
  isFinalTicket,
  isPermanentExecutionError,
  isValidResourceId,
} from "../utils/queue-execution.utils";

import type {
  ExecutionTicketDetailResponse,
  QueueExecutionOverview,
} from "../types/queue-execution.types";

export const useQueueTicket = (
  businessId: string,

  queueId: string,

  ticketId: string,

  enabled = true,
) => {
  const queryClient = useQueryClient();

  const queryKey = EXECUTION_QUERY_KEYS.detail(
    businessId,

    queueId,

    ticketId,
  );

  return useQuery({
    queryKey,

    queryFn: async ({ signal }) => {
      const response = await getQueueTicketById(
        queueId,

        ticketId,

        signal,
      );

      const cached =
        queryClient.getQueryData<ExecutionTicketDetailResponse>(queryKey);

      const overview = queryClient.getQueryData<QueueExecutionOverview>(
        EXECUTION_QUERY_KEYS.overview(businessId, queueId),
      );

      if (
        response.ticket.id !== ticketId ||
        response.ticket.queueId !== queueId ||
        response.ticket.businessId !== businessId ||
        !Number.isSafeInteger(response.executionRevision) ||
        response.executionRevision < 0
      ) {
        throw new Error("Invalid customer ticket response.");
      }

      const minimumRevision = Math.max(
        cached?.executionRevision ?? 0,

        overview?.queue.executionRevision ?? 0,
      );

      if (response.executionRevision < minimumRevision) {
        throw new Error("An outdated customer ticket response was received.");
      }

      return response;
    },

    enabled:
      enabled &&
      isValidResourceId(businessId) &&
      isValidResourceId(queueId) &&
      isValidResourceId(ticketId),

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

      const ticket = query.state.data?.ticket;

      if (ticket && isFinalTicket(ticket.status)) {
        return false;
      }

      return QUEUE_EXECUTION_CONFIG.TICKET_POLLING_INTERVAL;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: (query) =>
      !isPermanentExecutionError(query.state.error),

    refetchOnReconnect: (query) =>
      !isPermanentExecutionError(query.state.error),
  });
};
