import api from "../../../services/api";

import type { ApiResponse } from "../../../types/api.types";

import { BUSINESS_RESOURCES_CONFIG } from "../constants/business-resources.constants";

import type { BusinessResourcesResponse } from "../types/business-resources.types";

export const getBusinessResources = async (
  signal?: AbortSignal,
): Promise<BusinessResourcesResponse> => {
  const response = await api.get<ApiResponse<BusinessResourcesResponse>>(
    BUSINESS_RESOURCES_CONFIG.ENDPOINT,
    {
      signal,

      timeout: BUSINESS_RESOURCES_CONFIG.REQUEST_TIMEOUT_MS,
    },
  );

  return response.data.data;
};
