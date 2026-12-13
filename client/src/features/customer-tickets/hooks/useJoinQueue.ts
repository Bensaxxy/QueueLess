import { useMutation } from "@tanstack/react-query";

import { joinPublicQueue } from "../services/customer-ticket.service";

import {
  prepareJoinRequest,
  saveCustomerTicket,
  clearPendingJoinRequest,
} from "../utils/ticket-storage";

import type { JoinQueueDetails } from "../types/customer-ticket.types";

interface JoinQueueVariables {
  businessSlug: string;
  queueSlug: string;
  details: JoinQueueDetails;
}

export const useJoinQueue = () => {
  return useMutation({
    retry: false,

    gcTime: 0,

    mutationFn: async ({
      businessSlug,
      queueSlug,
      details,
    }: JoinQueueVariables) => {
      const request = prepareJoinRequest(businessSlug, queueSlug, details);

      const response = await joinPublicQueue(request);

      // Save the credential before clearing
      // the pending request or navigating.

      saveCustomerTicket({
        ticketId: response.ticket.id,

        ticketCode: response.ticket.ticketCode,

        accessToken: request.accessToken,

        businessSlug: response.business.slug,

        queueSlug: response.queue.slug,

        createdAt: response.ticket.joinedAt,
      });

      clearPendingJoinRequest(businessSlug, queueSlug);

      return response;
    },
  });
};
