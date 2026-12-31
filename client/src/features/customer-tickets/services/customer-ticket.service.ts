import axios from "axios";
import { env } from "../../../config/env";

import type { ApiResponse } from "../../../types/api.types";

import { CUSTOMER_TICKET_CONFIG } from "../constants/customer-ticket.constants";

import type {
  JoinQueueResponse,
  PendingJoinRequest,
  CustomerTicketResponse,
  CancelCustomerTicketResponse,
} from "../types/customer-ticket.types";

const customerTicketApi = axios.create({
  baseURL: env.API_URL,

  timeout: CUSTOMER_TICKET_CONFIG.REQUEST_TIMEOUT,

  withCredentials: false,

  headers: {
    "Content-Type": "application/json",
  },
});

const getAccessHeaders = (accessToken: string) => ({
  [CUSTOMER_TICKET_CONFIG.ACCESS_TOKEN_HEADER]: accessToken,
});

export const joinPublicQueue = async (
  request: PendingJoinRequest,
): Promise<JoinQueueResponse> => {
  const businessSlug = encodeURIComponent(request.businessSlug);

  const queueSlug = encodeURIComponent(request.queueSlug);

  const response = await customerTicketApi.post<ApiResponse<JoinQueueResponse>>(
    `/public/queues/${businessSlug}/${queueSlug}/join`,

    request.payload,

    {
      headers: getAccessHeaders(request.accessToken),
    },
  );

  return response.data.data;
};

export const getCustomerTicket = async (
  ticketId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<CustomerTicketResponse> => {
  const response = await customerTicketApi.get<
    ApiResponse<CustomerTicketResponse>
  >(
    `/public/tickets/${encodeURIComponent(ticketId)}`,

    {
      signal,

      headers: getAccessHeaders(accessToken),
    },
  );

  return response.data.data;
};

export const cancelCustomerTicket = async (
  ticketId: string,
  accessToken: string,
): Promise<CancelCustomerTicketResponse> => {
  const response = await customerTicketApi.post<
    ApiResponse<CancelCustomerTicketResponse>
  >(
    `/public/tickets/${encodeURIComponent(ticketId)}/cancel`,

    undefined,

    {
      headers: getAccessHeaders(accessToken),
    },
  );

  return response.data.data;
};
