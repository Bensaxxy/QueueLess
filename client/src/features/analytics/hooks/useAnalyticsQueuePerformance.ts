import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsQueuePerformance } from "../services/analytics.service";

import type { AnalyticsComparisonQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Queue performance hook
// --------------------------------------------------

export const useAnalyticsQueuePerformance = (
  businessId: string | null | undefined,

  query: AnalyticsComparisonQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.queues(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsQueuePerformance(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "historical",

      autoRefresh: options.autoRefresh,
    }),
  );
};
