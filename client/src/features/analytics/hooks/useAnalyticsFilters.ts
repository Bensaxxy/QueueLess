import { useCallback, useMemo, useState } from "react";

import type {
  AnalyticsDateRange,
  AnalyticsFilterState,
  AnalyticsInterval,
  AnalyticsPerformanceState,
} from "../types/analytics.types";

import type { AnalyticsFilterErrors } from "../utils/analytics-filter.utils";

import {
  DEFAULT_ANALYTICS_PERFORMANCE_STATE,
} from "../constants/analytics.constants";

import {
  createInitialAnalyticsFilters,
  normalizeAnalyticsFilters,
  normalizeAnalyticsPerformanceState,
  validateAnalyticsFilters,
  areAnalyticsFiltersEqual,
  countActiveAnalyticsFilters,
  createAnalyticsQuery,
  createAnalyticsTrendsQuery,
  createAnalyticsComparisonQuery,
} from "../utils/analytics-filter.utils";

import {
  getAnalyticsRangeCalendarDays,
  getDefaultAnalyticsCustomDates,
  isAnalyticsIntervalAvailable,
} from "../utils/analytics-date.utils";

interface UseAnalyticsFiltersOptions {
  businessTimezone?: string | null;

  initialQueueId?: string | null;

  initialServiceId?: string | null;
}

export const useAnalyticsFilters = (
  options: UseAnalyticsFiltersOptions = {},
) => {
  const createInitialState = () => ({
    ...createInitialAnalyticsFilters(options.businessTimezone),

    queueId: options.initialQueueId ?? null,

    serviceId: options.initialServiceId ?? null,
  });

  const [draftFilters, setDraftFilters] =
    useState<AnalyticsFilterState>(createInitialState);

  const [appliedFilters, setAppliedFilters] =
    useState<AnalyticsFilterState>(createInitialState);

  const [queuePerformance, setQueuePerformance] =
    useState<AnalyticsPerformanceState>(
      () => ({ ...DEFAULT_ANALYTICS_PERFORMANCE_STATE }),
    );

  const [servicePerformance, setServicePerformance] =
    useState<AnalyticsPerformanceState>(
      () => ({ ...DEFAULT_ANALYTICS_PERFORMANCE_STATE }),
    );

  const [errors, setErrors] = useState<AnalyticsFilterErrors>({});

  const draftValidation = useMemo(
    () => validateAnalyticsFilters(normalizeAnalyticsFilters(draftFilters)),
    [draftFilters],
  );

  const calendarDays = useMemo(
    () =>
      getAnalyticsRangeCalendarDays(
        draftFilters.range,
        draftFilters.timezone,
        draftFilters.startDate,
        draftFilters.endDate,
      ),
    [
      draftFilters.range,
      draftFilters.timezone,
      draftFilters.startDate,
      draftFilters.endDate,
    ],
  );

  const hasPendingChanges = !areAnalyticsFiltersEqual(
    normalizeAnalyticsFilters(draftFilters),
    normalizeAnalyticsFilters(appliedFilters),
  );

  const analyticsQuery = useMemo(
    () => createAnalyticsQuery(appliedFilters),
    [appliedFilters],
  );

  const trendsQuery = useMemo(
    () => createAnalyticsTrendsQuery(appliedFilters),
    [appliedFilters],
  );

  const queuePerformanceQuery = useMemo(
    () => createAnalyticsComparisonQuery(appliedFilters, queuePerformance),
    [appliedFilters, queuePerformance],
  );

  const servicePerformanceQuery = useMemo(
    () => createAnalyticsComparisonQuery(appliedFilters, servicePerformance),
    [appliedFilters, servicePerformance],
  );

  const updateQueuePerformance = useCallback(
    (state: AnalyticsPerformanceState) => {
      setQueuePerformance(normalizeAnalyticsPerformanceState(state));
    },
    [],
  );

  const updateServicePerformance = useCallback(
    (state: AnalyticsPerformanceState) => {
      setServicePerformance(normalizeAnalyticsPerformanceState(state));
    },
    [],
  );

  const updateDraft = useCallback(
    <K extends keyof AnalyticsFilterState>(
      key: K,
      value: AnalyticsFilterState[K],
    ) => {
      setDraftFilters((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const setRange = useCallback((range: AnalyticsDateRange) => {
    setDraftFilters((current) => {
      if (range !== "custom") {
        return { ...current, range, startDate: "", endDate: "" };
      }

      const dates = getDefaultAnalyticsCustomDates(current.timezone);

      return { ...current, range, ...dates };
    });
  }, []);

  const applyFilters = useCallback(() => {
    const normalized = normalizeAnalyticsFilters(draftFilters);

    if (!validateAnalyticsFilters(normalized).isValid) {
      return;
    }

    setDraftFilters(normalized);
    setAppliedFilters(normalized);
  }, [draftFilters]);

  const discardChanges = useCallback(() => {
    setDraftFilters(appliedFilters);
  }, [appliedFilters]);

  const applyResourceScope = useCallback(
    (queueId: string | null, serviceId: string | null) => {
      setDraftFilters((previous) => ({
        ...previous,
        queueId,
        serviceId,
      }));

      setAppliedFilters((previous) => ({
        ...previous,
        queueId,
        serviceId,
      }));

      setErrors({});
    },
    [],
  );

  const resetFilters = useCallback(() => {
    const initial = createInitialAnalyticsFilters(options.businessTimezone);

    setDraftFilters(initial);
    setAppliedFilters(initial);
  }, [options.businessTimezone]);

  return {
    appliedFilters,
    analyticsQuery,
    trendsQuery,
    queuePerformance,
    queuePerformanceQuery,
    updateQueuePerformance,
    servicePerformance,
    servicePerformanceQuery,
    updateServicePerformance,
    draftFilters,
    errors,
    draftValidation,
    calendarDays,
    activeFilterCount: countActiveAnalyticsFilters(draftFilters),
    hasPendingChanges,
    canApplyFilters: draftValidation.isValid,
    setRange,
    setTimezone: (value: string) => updateDraft("timezone", value),
    setStartDate: (value: string) => updateDraft("startDate", value),
    setEndDate: (value: string) => updateDraft("endDate", value),
    setQueueId: (value: string | null) => updateDraft("queueId", value),
    setServiceId: (value: string | null) => updateDraft("serviceId", value),
    setInterval: (value: AnalyticsInterval) => updateDraft("interval", value),
    isIntervalAvailable: (value: AnalyticsInterval) =>
      isAnalyticsIntervalAvailable(value, calendarDays),
    applyFilters,
    discardChanges,
    resetFilters,
    applyResourceScope,
  };
};
