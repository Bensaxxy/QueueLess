import { useCallback, useMemo, useState } from "react";

import type {
  AnalyticsQuery,
  AnalyticsComparisonQuery,
  AnalyticsSortField,
  AnalyticsSortOrder,
} from "../types/analytics.types";

import type {
  AnalyticsPerformanceView,
  AnalyticsPerformanceControlsState,
} from "../types/analytics-performance.types";

import {
  DEFAULT_ANALYTICS_PERFORMANCE_CONTROLS,
  ANALYTICS_PERFORMANCE_LIMITS,
} from "../constants/analytics-performance.constants";

import { ANALYTICS_SORT_FIELD_OPTIONS } from "../constants/analytics.constants";

import { getPerformanceDefaultSortOrder } from "../utils/analytics-performance.utils";

export const useAnalyticsPerformance = (query: AnalyticsQuery) => {
  const [controls, setControls] = useState<AnalyticsPerformanceControlsState>(
    () => ({
      ...DEFAULT_ANALYTICS_PERFORMANCE_CONTROLS,
    }),
  );

  const setSortBy = useCallback((sortBy: AnalyticsSortField) => {
    const isSupported = ANALYTICS_SORT_FIELD_OPTIONS.some(
      (option) => option.value === sortBy,
    );

    if (!isSupported) {
      return;
    }

    setControls((previous) => ({
      ...previous,
      sortBy,
      sortOrder: getPerformanceDefaultSortOrder(sortBy),
    }));
  }, []);

  const setSortOrder = useCallback((sortOrder: AnalyticsSortOrder) => {
    if (sortOrder !== "asc" && sortOrder !== "desc") {
      return;
    }

    setControls((previous) => ({
      ...previous,
      sortOrder,
    }));
  }, []);

  const setLimit = useCallback((limit: number) => {
    const isSupported = ANALYTICS_PERFORMANCE_LIMITS.some(
      (value) => value === limit,
    );

    if (!isSupported) {
      return;
    }

    setControls((previous) => ({
      ...previous,
      limit,
    }));
  }, []);

  const setView = useCallback((view: AnalyticsPerformanceView) => {
    if (view !== "chart" && view !== "table") {
      return;
    }

    setControls((previous) => ({
      ...previous,
      view,
    }));
  }, []);

  const sortByColumn = useCallback((sortBy: AnalyticsSortField) => {
    const isSupported = ANALYTICS_SORT_FIELD_OPTIONS.some(
      (option) => option.value === sortBy,
    );

    if (!isSupported) {
      return;
    }

    setControls((previous) => ({
      ...previous,

      sortBy,

      sortOrder:
        previous.sortBy === sortBy
          ? previous.sortOrder === "asc"
            ? "desc"
            : "asc"
          : getPerformanceDefaultSortOrder(sortBy),
    }));
  }, []);

  const resetControls = useCallback(() => {
    setControls({
      ...DEFAULT_ANALYTICS_PERFORMANCE_CONTROLS,
    });
  }, []);

  const comparisonQuery = useMemo<AnalyticsComparisonQuery>(
    () => ({
      ...query,

      sortBy: controls.sortBy,

      sortOrder: controls.sortOrder,

      limit: controls.limit,
    }),
    [query, controls.sortBy, controls.sortOrder, controls.limit],
  );

  return {
    controls,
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
