
import {
  useQuery,
} from "@tanstack/react-query";

import {
  useBusiness,
} from "../../business/hooks/useBusiness";

import {
  SERVICE_QUERY_KEYS,
  DEFAULT_SERVICE_PARAMS,
} from "../constants/service.constants";

import {
  getServices,
  getServiceById,
} from "../services/service.service";

import type {
  ServiceListParams,
} from "../types/service.types";

export const useServices = (
  params: ServiceListParams =
    DEFAULT_SERVICE_PARAMS
) => {
  const { data: business } = useBusiness();

  const businessId = business?.id ?? "";

  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.list(
      businessId,
      params
    ),

    queryFn: ({ signal }) =>
      getServices(params, signal),

    enabled: Boolean(
      businessId && business?.isActive
    ),

    staleTime: 30_000,

    retry: false,

    refetchOnWindowFocus: false,
  });
};

export const useService = (
  serviceId: string
) => {
  const { data: business } = useBusiness();

  const businessId = business?.id ?? "";

  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.detail(
      businessId,
      serviceId
    ),

    queryFn: ({ signal }) =>
      getServiceById(serviceId, signal),

    enabled: Boolean(
      businessId &&
      business?.isActive &&
      serviceId
    ),

    staleTime: 30_000,

    retry: false,
  });
};
