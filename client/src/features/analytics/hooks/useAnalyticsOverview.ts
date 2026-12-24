import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsOverview } from "../services/analytics.service";

import type { AnalyticsQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Analytics overview hook
// --------------------------------------------------

export const useAnalyticsOverview = (
  businessId: string | null | undefined,

  query: AnalyticsQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.overview(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsOverview(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "overview",

      autoRefresh: options.autoRefresh,
    }),
  );
};
