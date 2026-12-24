import { useQuery } from "@tanstack/react-query";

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

export const useQueueTicket = (
  businessId: string,

  queueId: string,

  ticketId: string,

  enabled = true,
) => {
  return useQuery({
    queryKey: EXECUTION_QUERY_KEYS.detail(
      businessId,

      queueId,

      ticketId,
    ),

    queryFn: ({ signal }) =>
      getQueueTicketById(
        queueId,

        ticketId,

        signal,
      ),

    enabled:
      enabled &&
      isValidResourceId(businessId) &&
      isValidResourceId(queueId) &&
      isValidResourceId(ticketId),

    staleTime: QUEUE_EXECUTION_CONFIG.QUERY_STALE_TIME,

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
