import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsServicePerformance } from "../services/analytics.service";

import type { AnalyticsComparisonQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Service performance hook
// --------------------------------------------------

export const useAnalyticsServicePerformance = (
  businessId: string | null | undefined,

  query: AnalyticsComparisonQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.services(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsServicePerformance(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "historical",

      autoRefresh: options.autoRefresh,
    }),
  );
};
