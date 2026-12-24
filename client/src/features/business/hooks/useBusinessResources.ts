import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import axios from "axios";

import {
  BUSINESS_RESOURCES_CONFIG,
  BUSINESS_RESOURCE_QUERY_KEYS,
} from "../constants/business-resources.constants";

import { getBusinessResources } from "../services/business-resources.service";

import {
  createBusinessResourceOptions,
  isBusinessResourceAccessDenied,
  isBusinessResourceRateLimited,
} from "../utils/business-resources.utils";

import type { BusinessResource } from "../types/business-resources.types";

const EMPTY_RESOURCES: readonly BusinessResource[] = [];

interface UseBusinessResourcesOptions {
  enabled?: boolean;
}

export const useBusinessResources = (
  businessId: string | null | undefined,

  options: UseBusinessResourcesOptions = {},
) => {
  const enabled = Boolean(businessId) && options.enabled !== false;

  const query = useQuery({
    queryKey: BUSINESS_RESOURCE_QUERY_KEYS.catalogue(businessId ?? ""),

    queryFn: ({ signal }) => getBusinessResources(signal),

    enabled,

    staleTime: BUSINESS_RESOURCES_CONFIG.STALE_TIME_MS,

    gcTime: BUSINESS_RESOURCES_CONFIG.GC_TIME_MS,

    networkMode: "online",

    refetchOnWindowFocus: false,

    refetchOnReconnect: (queryState) => {
      const error = queryState.state.error;

      return (
        !isBusinessResourceAccessDenied(error) &&
        !isBusinessResourceRateLimited(error)
      );
    },

    retry: (failureCount, error) => {
      if (failureCount >= BUSINESS_RESOURCES_CONFIG.MAX_RETRY_ATTEMPTS) {
        return false;
      }

      if (axios.isCancel(error) || !axios.isAxiosError(error)) {
        return false;
      }

      const status = error.response?.status;

      return status === undefined || status >= 500;
    },
  });

  const isAccessDenied = isBusinessResourceAccessDenied(query.error);

  const isRateLimited = isBusinessResourceRateLimited(query.error);

  const data = enabled && !isAccessDenied ? query.data : undefined;

  const queues = data?.queues ?? EMPTY_RESOURCES;

  const services = data?.services ?? EMPTY_RESOURCES;

  const queueOptions = useMemo(
    () => createBusinessResourceOptions(queues, "queue"),

    [queues],
  );

  const serviceOptions = useMemo(
    () => createBusinessResourceOptions(services, "service"),

    [services],
  );

  const isPaused = query.fetchStatus === "paused";

  const isComplete =
    Boolean(data) && !query.isError && !isPaused && !query.isFetching;

  const canRetry =
    enabled &&
    !query.isFetching &&
    !isPaused &&
    !isAccessDenied &&
    !isRateLimited;

  return {
    data,

    queues,

    services,

    queueOptions,

    serviceOptions,

    isLoading: enabled && query.isPending && !isPaused,

    isFetching: query.isFetching,

    isError: query.isError,

    isPaused,

    isAccessDenied,

    isRateLimited,

    isComplete,

    isStale: Boolean(data) && (query.isError || isPaused || query.isStale),

    hasCachedResources: Boolean(data),

    hasQueues: queues.length > 0,

    hasServices: services.length > 0,

    totalQueues: queues.length,

    totalServices: services.length,

    generatedAt: data?.generatedAt ?? null,

    error: query.error,

    canRetry,

    refetch: query.refetch,
  };
};
