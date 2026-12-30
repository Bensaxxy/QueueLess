import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import axios from "axios";

import {
  CUSTOMER_TICKET_CONFIG,
  TICKET_QUERY_KEYS,
  TERMINAL_TICKET_STATUSES,
} from "../constants/customer-ticket.constants";

import { getCustomerTicket } from "../services/customer-ticket.service";

import type { StoredTicket } from "../types/customer-ticket.types";
import { createCustomerSocket } from "../../../lib/realtime/realtime.client";
import { registerRealtimeSocket } from "../../../lib/realtime/realtime-session";
import type { RealtimeEvent } from "../../../lib/realtime/realtime.types";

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
  const [realtimeReady, setRealtimeReady] = useState(false);
  const query = useQuery({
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
      if (isPermanentTicketError(query.state.error)) return false;
      const status = query.state.data?.ticket.status;
      if (status && TERMINAL_TICKET_STATUSES.includes(status)) return false;
      if (query.state.status === "error") return 30_000;
      return realtimeReady ? 45_000 : CUSTOMER_TICKET_CONFIG.POLLING_INTERVAL;
    },
  });

  const ticketStatus = query.data?.ticket.status;
  const isTerminal = ticketStatus !== undefined && TERMINAL_TICKET_STATUSES.includes(ticketStatus);

  useEffect(() => {
    if (!credential || credential.ticketId !== ticketId || isTerminal) {
      setRealtimeReady(false);
      return;
    }
    const socket = createCustomerSocket(ticketId, credential.accessToken);
    const unregister = registerRealtimeSocket(socket);
    const onReady = () => {
      setRealtimeReady(true);
      void query.refetch();
    };
    const onDisconnect = () => setRealtimeReady(false);
    const refresh = (event: RealtimeEvent<{ ticketId?: string; queueId?: string }>) => {
      if (event.version !== 1) return;
      if (event.data.ticketId && event.data.ticketId !== ticketId) return;
      void query.refetch();
    };
    socket.on("server:ready", onReady);
    socket.on("disconnect", onDisconnect);
    socket.on("customer:ticket:changed", refresh);
    socket.on("customer:queue:changed", refresh);
    socket.connect();
    return () => {
      socket.off("server:ready", onReady);
      socket.off("disconnect", onDisconnect);
      socket.off("customer:ticket:changed", refresh);
      socket.off("customer:queue:changed", refresh);
      socket.disconnect();
      unregister();
      setRealtimeReady(false);
    };
  }, [credential, isTerminal, query.refetch, ticketId]);

  return query;
};
