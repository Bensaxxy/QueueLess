import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsPeakHours } from "../services/analytics.service";

import type { AnalyticsQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Peak arrival hours hook
// --------------------------------------------------

export const useAnalyticsPeakHours = (
  businessId: string | null | undefined,

  query: AnalyticsQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.peakHours(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsPeakHours(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "historical",

      autoRefresh: options.autoRefresh,
    }),
  );
};
