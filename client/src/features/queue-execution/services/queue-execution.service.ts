import api from "../../../services/api";

import type { ApiResponse } from "../../../types/api.types";

import type {
  QueueExecutionOverview,
  ExecutionTicketListParams,
  ExecutionTicketListResponse,
  ExecutionTicketDetailResponse,
  QueueExecutionActionInput,
  QueueExecutionActionRequest,
  QueueExecutionActionResponse,
} from "../types/queue-execution.types";

const BASE_PATH = "/queue-execution";

// --------------------------------------------------
// Get queue execution overview
// --------------------------------------------------

export const getQueueExecutionOverview = async (
  queueId: string,

  signal?: AbortSignal,
): Promise<QueueExecutionOverview> => {
  const response = await api.get<ApiResponse<QueueExecutionOverview>>(
    `${BASE_PATH}/${queueId}/overview`,
    {
      signal,
    },
  );

  return response.data.data;
};

// --------------------------------------------------
// Get queue tickets
// --------------------------------------------------

export const getQueueTickets = async (
  queueId: string,

  params: ExecutionTicketListParams,

  signal?: AbortSignal,
): Promise<ExecutionTicketListResponse> => {
  const response = await api.get<ApiResponse<ExecutionTicketListResponse>>(
    `${BASE_PATH}/${queueId}/tickets`,
    {
      params,

      signal,
    },
  );

  return response.data.data;
};

// --------------------------------------------------
// Get individual ticket
// --------------------------------------------------

export const getQueueTicketById = async (
  queueId: string,

  ticketId: string,

  signal?: AbortSignal,
): Promise<ExecutionTicketDetailResponse> => {
  const response = await api.get<
    ApiResponse<ExecutionTicketDetailResponse>
  >(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}`,
    {
      signal,
    },
  );

  return response.data.data;
};

// --------------------------------------------------
// Call next customer
// --------------------------------------------------

export const callNextCustomer = async (
  queueId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/call-next`,
    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Start service
// --------------------------------------------------

export const startCustomerService = async (
  queueId: string,

  ticketId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}/start`,

    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Complete service
// --------------------------------------------------

export const completeCustomerService = async (
  queueId: string,

  ticketId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}/complete`,

    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Skip customer
// --------------------------------------------------

export const skipCustomer = async (
  queueId: string,

  ticketId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}/skip`,

    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Cancel customer ticket
// --------------------------------------------------

export const cancelBusinessTicket = async (
  queueId: string,

  ticketId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}/cancel`,

    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Requeue customer
// --------------------------------------------------

export const requeueCustomer = async (
  queueId: string,

  ticketId: string,

  input: QueueExecutionActionInput,
): Promise<QueueExecutionActionResponse> => {
  const response = await api.post<ApiResponse<QueueExecutionActionResponse>>(
    `${BASE_PATH}/${queueId}/tickets/${ticketId}/requeue`,

    input,
  );

  return response.data.data;
};

// --------------------------------------------------
// Unified execution action
// --------------------------------------------------

export const executeQueueAction = async (
  request: QueueExecutionActionRequest,
): Promise<QueueExecutionActionResponse> => {
  switch (request.action) {
    case "CALL_NEXT":
      return callNextCustomer(
        request.queueId,

        request.input,
      );

    case "START_SERVICE":
      return startCustomerService(
        request.queueId,

        request.ticketId,

        request.input,
      );

    case "COMPLETE_SERVICE":
      return completeCustomerService(
        request.queueId,

        request.ticketId,

        request.input,
      );

    case "SKIP_CUSTOMER":
      return skipCustomer(
        request.queueId,

        request.ticketId,

        request.input,
      );

    case "CANCEL_TICKET":
      return cancelBusinessTicket(
        request.queueId,

        request.ticketId,

        request.input,
      );

    case "REQUEUE_CUSTOMER":
      return requeueCustomer(
        request.queueId,

        request.ticketId,

        request.input,
      );

    default: {
      const unsupportedAction: never = request;

      throw new Error(
        `Unsupported execution action: ${String(unsupportedAction)}`,
      );
    }
  }
};
