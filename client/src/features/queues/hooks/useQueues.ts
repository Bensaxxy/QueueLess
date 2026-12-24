
import { useQuery } from "@tanstack/react-query";

import { useBusiness } from "../../business/hooks/useBusiness";

import {
  getQueues,
  getQueueById,
} from "../services/queue.service";

import {
  DEFAULT_QUEUE_PARAMS,
  QUEUE_QUERY_KEYS,
} from "../constants/queue.constants";

import type {
  QueueListParams,
} from "../types/queue.types";

export const useQueues = (
  params: QueueListParams =
    DEFAULT_QUEUE_PARAMS
) => {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  const businessId = business?.id ?? "";

  return useQuery({
    queryKey: QUEUE_QUERY_KEYS.list(
      businessId,
      params
    ),

    queryFn: async ({ signal }) => {
      const result = await getQueues(params, signal);

      if (params.page > result.pagination.totalPages) {
        return getQueues(
          {
            ...params,
            page: Math.max(1, result.pagination.totalPages),
          },
          signal,
        );
      }

      return result;
    },

    enabled: Boolean(
      businessId && business?.isActive
    ),

    staleTime: 30_000,

    retry: false,

    refetchOnWindowFocus: false,
  });
};

export const useQueue = (
  queueId?: string
) => {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  const businessId = business?.id ?? "";

  return useQuery({
    queryKey: QUEUE_QUERY_KEYS.detail(
      businessId,
      queueId ?? ""
    ),

    queryFn: ({ signal }) =>
      getQueueById(queueId!, signal),

    enabled: Boolean(
      businessId &&
        business?.isActive &&
        queueId
    ),

    staleTime: 30_000,

    retry: false,

    refetchOnWindowFocus: false,
  });
};
