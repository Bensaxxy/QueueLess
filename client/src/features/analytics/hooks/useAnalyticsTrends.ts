import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsTrends } from "../services/analytics.service";

import type { AnalyticsTrendsQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Analytics trends hook
// --------------------------------------------------

export const useAnalyticsTrends = (
  businessId: string | null | undefined,

  query: AnalyticsTrendsQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.trends(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsTrends(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "historical",

      autoRefresh: options.autoRefresh,
    }),
  );
};
