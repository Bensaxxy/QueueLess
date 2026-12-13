
import { publicApi } from "../../../lib/public-api";

import type {
  ApiResponse,
} from "../../../types/api.types";

import type {
  PublicQueueResponse,
} from "../types/public-queue.types";

export const getPublicQueue = async (
  businessSlug: string,
  queueSlug: string,
  signal?: AbortSignal
): Promise<PublicQueueResponse> => {
  const response = await publicApi.get<
    ApiResponse<PublicQueueResponse>
  >(
    `/public/queues/${encodeURIComponent(
      businessSlug
    )}/${encodeURIComponent(queueSlug)}`,
    {
      signal,
    }
  );

  return response.data.data;
};
