import { useState } from "react";

import { ANALYTICS_PERFORMANCE_LIMITS } from "../constants/analytics-performance.constants";

import { getPerformanceDefaultSortOrder } from "../utils/analytics-performance.utils";

import type { AnalyticsComparisonQuery } from "../types/analytics.types";

import type { AnalyticsPerformanceView } from "../types/analytics-performance.types";

type PerformanceState = Pick<
  AnalyticsComparisonQuery,
  "sortBy" | "sortOrder" | "limit"
>;

type SortField = PerformanceState["sortBy"];

type SortOrder = PerformanceState["sortOrder"];

interface UseAnalyticsPerformanceOptions {
  state: PerformanceState;

  comparisonQuery: AnalyticsComparisonQuery;

  onChange: (state: PerformanceState) => void;

  onReset: () => void;
}

export const useAnalyticsPerformance = ({
  state,
  comparisonQuery,
  onChange,
  onReset,
}: UseAnalyticsPerformanceOptions) => {
  const [view, setView] = useState<AnalyticsPerformanceView>("chart");

  const setSortBy = (sortBy: SortField) => {
    onChange({
      ...state,
      sortBy,
      sortOrder: getPerformanceDefaultSortOrder(sortBy),
    });
  };

  const setSortOrder = (sortOrder: SortOrder) => {
    if (sortOrder !== "asc" && sortOrder !== "desc") {
      return;
    }

    onChange({
      ...state,
      sortOrder,
    });
  };

  const setLimit = (limit: number) => {
    if (!ANALYTICS_PERFORMANCE_LIMITS.some((value) => value === limit)) {
      return;
    }

    onChange({
      ...state,
      limit,
    });
  };

  const sortByColumn = (sortBy: SortField) => {
    const sortOrder =
      state.sortBy === sortBy
        ? state.sortOrder === "asc"
          ? "desc"
          : "asc"
        : getPerformanceDefaultSortOrder(sortBy);

    onChange({
      ...state,
      sortBy,
      sortOrder,
    });
  };

  const resetControls = () => {
    setView("chart");
    onReset();
  };

  return {
    controls: {
      ...state,
      view,
    },
    comparisonQuery,
    setSortBy,
    setSortOrder,
    setLimit,
    setView,
    sortByColumn,
    resetControls,
  };
};

export type AnalyticsPerformanceController = ReturnType<
  typeof useAnalyticsPerformance
>;
