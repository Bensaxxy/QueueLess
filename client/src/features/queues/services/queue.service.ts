
import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  Queue,
  QueueStatus,
  QueueListParams,
  QueueListResponse,
  CreateQueuePayload,
  UpdateQueuePayload,
} from "../types/queue.types";

export const getQueues = async (
  params: QueueListParams,
  signal?: AbortSignal,
): Promise<QueueListResponse> => {
  const response = await api.get<ApiResponse<QueueListResponse>>("/queues", {
    params,
    signal,
  });

  return response.data.data;
};

export const getQueueById = async (
  queueId: string,
  signal?: AbortSignal,
): Promise<Queue> => {
  const response = await api.get<ApiResponse<Queue>>(`/queues/${queueId}`, {
    signal,
  });

  return response.data.data;
};

export const createQueue = async (
  payload: CreateQueuePayload,
): Promise<Queue> => {
  const response = await api.post<ApiResponse<Queue>>("/queues", payload);

  return response.data.data;
};

export const updateQueue = async (
  queueId: string,
  payload: UpdateQueuePayload,
): Promise<Queue> => {
  const response = await api.patch<ApiResponse<Queue>>(
    `/queues/${queueId}`,
    payload,
  );

  return response.data.data;
};

export const updateQueueStatus = async (
  queueId: string,
  status: QueueStatus,
): Promise<Queue> => {
  const response = await api.patch<ApiResponse<Queue>>(
    `/queues/${queueId}/status`,
    {
      status,
    },
  );

  return response.data.data;
};

export const updateQueueArchive = async (
  queueId: string,
  isArchived: boolean,
): Promise<Queue> => {
  const response = await api.patch<ApiResponse<Queue>>(
    `/queues/${queueId}/archive`,
    {
      isArchived,
    },
  );

  return response.data.data;
};
