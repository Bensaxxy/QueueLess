import api from "../../../services/api";

import type { ApiResponse } from "../../../types/api.types";

import type {
  CustomerRecordsParams,
  CustomerRecordsResponse,
} from "../types/customer-records.types";

export const getExecutionCustomerRecords = async (
  queueId: string,
  params: CustomerRecordsParams,
  signal?: AbortSignal,
): Promise<CustomerRecordsResponse> => {
  const response = await api.get<ApiResponse<CustomerRecordsResponse>>(
    `/queue-execution/${encodeURIComponent(queueId)}/tickets`,
    {
      params,
      signal,
    },
  );

  return response.data.data;
};
