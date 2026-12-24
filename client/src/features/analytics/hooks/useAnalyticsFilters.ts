import { useCallback, useMemo, useState } from "react";

import type {
  AnalyticsDateRange,
  AnalyticsFilterState,
  AnalyticsInterval,
} from "../types/analytics.types";

import {
  createInitialAnalyticsFilters,
  normalizeAnalyticsFilters,
  validateAnalyticsFilters,
  areAnalyticsFiltersEqual,
  countActiveAnalyticsFilters,
  createAnalyticsQuery,
  createAnalyticsTrendsQuery,
} from "../utils/analytics-filter.utils";

import {
  getAnalyticsRangeCalendarDays,
  getDefaultAnalyticsCustomDates,
  isAnalyticsIntervalAvailable,
} from "../utils/analytics-date.utils";

interface UseAnalyticsFiltersOptions {
  businessTimezone?: string | null;
}

export const useAnalyticsFilters = ({
  businessTimezone,
}: UseAnalyticsFiltersOptions = {}) => {
  const [appliedFilters, setAppliedFilters] = useState<AnalyticsFilterState>(
    () => createInitialAnalyticsFilters(businessTimezone),
  );

  const [draftFilters, setDraftFilters] = useState<AnalyticsFilterState>(
    () => createInitialAnalyticsFilters(businessTimezone),
  );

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

  const errors = useMemo(() => ({}), []);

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

  const resetFilters = useCallback(() => {
    const initial = createInitialAnalyticsFilters(businessTimezone);

    setDraftFilters(initial);
    setAppliedFilters(initial);
  }, [businessTimezone]);

  return {
    appliedFilters,
    analyticsQuery,
    trendsQuery,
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
  };
};
