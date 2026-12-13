
import { useQuery } from "@tanstack/react-query";

import { getPublicQueue } from "../services/public-queue.service";

export const PUBLIC_QUEUE_QUERY_KEYS = {
  all: ["public-queues"] as const,

  detail: (
    businessSlug: string,
    queueSlug: string
  ) =>
    [
      "public-queues",
      businessSlug,
      queueSlug,
    ] as const,
};

export const usePublicQueue = (
  businessSlug?: string,
  queueSlug?: string
) => {
  return useQuery({
    queryKey:
      PUBLIC_QUEUE_QUERY_KEYS.detail(
        businessSlug ?? "",
        queueSlug ?? ""
      ),

    queryFn: ({ signal }) =>
      getPublicQueue(
        businessSlug!,
        queueSlug!,
        signal
      ),

    enabled: Boolean(
      businessSlug && queueSlug
    ),

    staleTime: 5_000,

    refetchInterval: 15_000,

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,

    retry: false,
  });
};
