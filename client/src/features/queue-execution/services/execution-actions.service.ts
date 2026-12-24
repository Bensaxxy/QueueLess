import api from "../../../services/api";

import type { ApiResponse } from "../../../types/api.types";

import { EXECUTION_ACTION_ENDPOINTS } from "../constants/execution-actions.constants";

import type {
  ExecutionActionRequest,
  ExecutionActionResponse,
} from "../types/execution-actions.types";

export const executeQueueAction = async (
  request: ExecutionActionRequest,
): Promise<ExecutionActionResponse> => {
  const { queueId, ticketId, action, payload } = request;

  const baseUrl = `/queue-execution/${encodeURIComponent(queueId)}`;

  if (action === "CALL_NEXT") {
    const response = await api.post<ApiResponse<ExecutionActionResponse>>(
      `${baseUrl}/call-next`,
      payload,
    );

    return response.data.data;
  }

  if (!ticketId) {
    throw new Error("A ticket identifier is required for this operation.");
  }

  const endpoint = EXECUTION_ACTION_ENDPOINTS[action];

  const response = await api.post<ApiResponse<ExecutionActionResponse>>(
    `${baseUrl}/tickets/${encodeURIComponent(ticketId)}/${endpoint}`,
    payload,
  );

  return response.data.data;
};
