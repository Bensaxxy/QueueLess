import { useQuery } from "@tanstack/react-query";

import { ANALYTICS_QUERY_KEYS } from "../constants/analytics.constants";

import { getAnalyticsStatusDistribution } from "../services/analytics.service";

import type { AnalyticsQuery } from "../types/analytics.types";

import {
  createAnalyticsQueryOptions,
  type AnalyticsHookOptions,
} from "../utils/analytics-query.utils";

// --------------------------------------------------
// Ticket status distribution hook
// --------------------------------------------------

export const useAnalyticsStatusDistribution = (
  businessId: string | null | undefined,

  query: AnalyticsQuery,

  options: AnalyticsHookOptions = {},
) => {
  const resolvedBusinessId = businessId ?? "";

  return useQuery(
    createAnalyticsQueryOptions({
      queryKey: ANALYTICS_QUERY_KEYS.statusDistribution(
        resolvedBusinessId,

        query,
      ),

      queryFn: (signal) =>
        getAnalyticsStatusDistribution(
          query,

          signal,
        ),

      enabled: Boolean(businessId) && options.enabled !== false,

      refreshMode: "historical",

      autoRefresh: options.autoRefresh,
    }),
  );
};
