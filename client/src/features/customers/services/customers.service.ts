import api from "../../../services/api";

import type {
  ApiResponse,
} from "../../../types/api.types";

import type {
  CustomerListQuery,
  CustomerListResponse,
} from "../types/customers.types";

export const getCustomers = async (
  query: CustomerListQuery,

  signal?: AbortSignal,
): Promise<CustomerListResponse> => {
  const response = await api.get<
    ApiResponse<CustomerListResponse>
  >("/customers", {
    params: query,

    signal,
  });

  return response.data.data;
};