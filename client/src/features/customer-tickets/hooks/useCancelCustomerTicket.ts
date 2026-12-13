import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelCustomerTicket } from "../services/customer-ticket.service";

import { TICKET_QUERY_KEYS } from "../constants/customer-ticket.constants";

import type { StoredTicket } from "../types/customer-ticket.types";

export const useCancelCustomerTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,

    gcTime: 0,

    mutationFn: (credential: StoredTicket) => {
      return cancelCustomerTicket(credential.ticketId, credential.accessToken);
    },

    onMutate: async (credential) => {
      await queryClient.cancelQueries({
        queryKey: TICKET_QUERY_KEYS.detail(credential.ticketId),
      });
    },

    onSuccess: async (response, credential) => {
      const queryKey = TICKET_QUERY_KEYS.detail(credential.ticketId);

      await queryClient.cancelQueries({
        queryKey,
      });

      queryClient.setQueryData(queryKey, response);
    },

    onSettled: (_data, _error, credential) => {
      return queryClient.invalidateQueries({
        queryKey: TICKET_QUERY_KEYS.detail(credential.ticketId),
      });
    },
  });
};
