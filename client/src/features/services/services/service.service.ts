
import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  Service,
  ServiceListParams,
  ServiceListResponse,
  CreateServicePayload,
  UpdateServicePayload,
  UpdateServiceStatusPayload,
} from "../types/service.types";

export const getServices = async (
  params: ServiceListParams,
  signal?: AbortSignal,
): Promise<ServiceListResponse> => {
  const response = await api.get<ApiResponse<ServiceListResponse>>(
    "/services",
    {
      params,
      signal,
    },
  );

  return response.data.data;
};

export const getServiceById = async (
  serviceId: string,
  signal?: AbortSignal,
): Promise<Service> => {
  const response = await api.get<ApiResponse<Service>>(
    `/services/${serviceId}`,
    {
      signal,
    },
  );

  return response.data.data;
};

export const createService = async (
  payload: CreateServicePayload,
): Promise<Service> => {
  const response = await api.post<ApiResponse<Service>>("/services", payload);

  return response.data.data;
};

export const updateService = async (
  serviceId: string,
  payload: UpdateServicePayload,
): Promise<Service> => {
  const response = await api.patch<ApiResponse<Service>>(
    `/services/${serviceId}`,
    payload,
  );

  return response.data.data;
};

export const updateServiceStatus = async (
  serviceId: string,
  payload: UpdateServiceStatusPayload,
): Promise<Service> => {
  const response = await api.patch<ApiResponse<Service>>(
    `/services/${serviceId}/status`,
    payload,
  );

  return response.data.data;
};
