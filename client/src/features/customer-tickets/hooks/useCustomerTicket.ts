import { useQuery } from "@tanstack/react-query";

import axios from "axios";

import {
  CUSTOMER_TICKET_CONFIG,
  TICKET_QUERY_KEYS,
  TERMINAL_TICKET_STATUSES,
} from "../constants/customer-ticket.constants";

import { getCustomerTicket } from "../services/customer-ticket.service";

import type { StoredTicket } from "../types/customer-ticket.types";

const isPermanentTicketError = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;

  return status === 400 || status === 401 || status === 403 || status === 404;
};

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

    refetchOnWindowFocus: (query) => !isPermanentTicketError(query.state.error),

    refetchOnReconnect: (query) => !isPermanentTicketError(query.state.error),

    refetchIntervalInBackground: false,

    refetchInterval: (query) => {
      if (isPermanentTicketError(query.state.error)) {
        return false;
      }

      const status = query.state.data?.ticket.status;

      if (status && TERMINAL_TICKET_STATUSES.includes(status)) {
        return false;
      }

      if (query.state.status === "error") {
        return 30_000;
      }

      return CUSTOMER_TICKET_CONFIG.POLLING_INTERVAL;
    },
  });
};
