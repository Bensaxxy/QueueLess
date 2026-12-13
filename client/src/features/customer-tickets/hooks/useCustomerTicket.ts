import { useQuery } from "@tanstack/react-query";

import {
  CUSTOMER_TICKET_CONFIG,
  TICKET_QUERY_KEYS,
  TERMINAL_TICKET_STATUSES,
} from "../constants/customer-ticket.constants";

import { getCustomerTicket } from "../services/customer-ticket.service";

import type { StoredTicket } from "../types/customer-ticket.types";

export const useCustomerTicket = (
  ticketId: string,
  credential: StoredTicket | null,
) => {
  return useQuery({
    queryKey: TICKET_QUERY_KEYS.detail(ticketId),

    enabled: Boolean(
      ticketId && credential && credential.ticketId === ticketId,
    ),

    queryFn: ({ signal }) => {
      if (!credential) {
        throw new Error("Ticket access credential is unavailable.");
      }

      return getCustomerTicket(ticketId, credential.accessToken, signal);
    },

    staleTime: 0,

    gcTime: 0,

    retry: false,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    refetchIntervalInBackground: false,

    refetchInterval: (query) => {
      if (query.state.status === "error") {
        return false;
      }

      const status = query.state.data?.ticket.status;

      if (status && TERMINAL_TICKET_STATUSES.includes(status)) {
        return false;
      }

      return CUSTOMER_TICKET_CONFIG.POLLING_INTERVAL;
    },
  });
};
