import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsDashboard } from "../services/analytics.service";

import type { AnalyticsQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Main business dashboard analytics hook
// --------------------------------------------------

export const useAnalyticsDashboard = (
  businessId: string | null | undefined,

  query: AnalyticsQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.dashboard(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsDashboard(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "dashboard",

      autoRefresh: options.autoRefresh,
    }),
  );
};
