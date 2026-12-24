import {
  ANALYTICS_CONFIG,
  ANALYTICS_DATE_RANGE_OPTIONS,
  ANALYTICS_INTERVAL_OPTIONS,
  ANALYTICS_SORT_FIELD_OPTIONS,
  ANALYTICS_SORT_ORDER_OPTIONS,
  DEFAULT_ANALYTICS_FILTER_STATE,
  DEFAULT_ANALYTICS_PERFORMANCE_STATE,
} from "../constants/analytics.constants";

import type {
  AnalyticsFilterState,
  AnalyticsPerformanceState,
  AnalyticsQuery,
  AnalyticsTrendsQuery,
  AnalyticsComparisonQuery,
} from "../types/analytics.types";

import {
  getAnalyticsRangeCalendarDays,
  isValidAnalyticsTimezone,
  resolveAnalyticsTimezone,
  resolveSupportedAnalyticsInterval,
  validateAnalyticsCustomDates,
} from "./analytics-date.utils";

// --------------------------------------------------
// Resource identifier pattern
// --------------------------------------------------

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

// --------------------------------------------------
// Analytics filter validation
// --------------------------------------------------

export interface AnalyticsFilterErrors {
  range?: string;
  timezone?: string;
  startDate?: string;
  endDate?: string;
  dateRange?: string;
  queueId?: string;
  serviceId?: string;
  interval?: string;
}

export interface AnalyticsFilterValidationResult {
  isValid: boolean;
  errors: AnalyticsFilterErrors;
}

// --------------------------------------------------
// Validate resource identifier
// --------------------------------------------------

export const isValidAnalyticsResourceId = (value: string): boolean =>
  OBJECT_ID_PATTERN.test(value);

// --------------------------------------------------
// Create initial analytics filter state
// --------------------------------------------------

export const createInitialAnalyticsFilters = (
  businessTimezone?: string | null,
): AnalyticsFilterState => ({
  ...DEFAULT_ANALYTICS_FILTER_STATE,

  timezone: resolveAnalyticsTimezone(businessTimezone),
});

// --------------------------------------------------
// Normalize resource identifier
// --------------------------------------------------

const normalizeResourceId = (value: string | null): string | null => {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();

  return normalized || null;
};

// --------------------------------------------------
// Normalize analytics filters
// --------------------------------------------------

export const normalizeAnalyticsFilters = (
  filters: AnalyticsFilterState,
): AnalyticsFilterState => {
  const timezone = filters.timezone.trim();

  const startDate = filters.range === "custom" ? filters.startDate.trim() : "";

  const endDate = filters.range === "custom" ? filters.endDate.trim() : "";

  const calendarDays = getAnalyticsRangeCalendarDays(
    filters.range,
    timezone,
    startDate,
    endDate,
  );

  return {
    ...filters,

    timezone,
    startDate,
    endDate,

    queueId: normalizeResourceId(filters.queueId),

    serviceId: normalizeResourceId(filters.serviceId),

    interval: resolveSupportedAnalyticsInterval(filters.interval, calendarDays),
  };
};

// --------------------------------------------------
// Validate analytics filters
// --------------------------------------------------

export const validateAnalyticsFilters = (
  filters: AnalyticsFilterState,
): AnalyticsFilterValidationResult => {
  const errors: AnalyticsFilterErrors = {};

  const isValidRange = ANALYTICS_DATE_RANGE_OPTIONS.some(
    (option) => option.value === filters.range,
  );

  if (!isValidRange) {
    errors.range = "Select a valid reporting period.";
  }

  const isValidTimezone = isValidAnalyticsTimezone(filters.timezone);

  if (!isValidTimezone) {
    errors.timezone = "Select a valid reporting timezone.";
  }

  if (
    filters.queueId !== null &&
    !isValidAnalyticsResourceId(filters.queueId)
  ) {
    errors.queueId = "Select a valid queue.";
  }

  if (
    filters.serviceId !== null &&
    !isValidAnalyticsResourceId(filters.serviceId)
  ) {
    errors.serviceId = "Select a valid service.";
  }

  if (
    !ANALYTICS_INTERVAL_OPTIONS.some(
      (option) => option.value === filters.interval,
    )
  ) {
    errors.interval = "Select a valid reporting interval.";
  }

  if (filters.range === "custom" && isValidTimezone) {
    const validation = validateAnalyticsCustomDates(
      filters.startDate,
      filters.endDate,
      filters.timezone,
    );

    if (validation.startDateError) {
      errors.startDate = validation.startDateError;
    }

    if (validation.endDateError) {
      errors.endDate = validation.endDateError;
    }

    if (validation.rangeError) {
      errors.dateRange = validation.rangeError;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,

    errors,
  };
};

// --------------------------------------------------
// Build shared analytics query
// --------------------------------------------------

export const createAnalyticsQuery = (
  filters: AnalyticsFilterState,
): AnalyticsQuery => ({
  range: filters.range,

  timezone: filters.timezone,

  ...(filters.range === "custom"
    ? {
        startDate: filters.startDate,
        endDate: filters.endDate,
      }
    : {}),

  ...(filters.queueId
    ? {
        queueId: filters.queueId,
      }
    : {}),

  ...(filters.serviceId
    ? {
        serviceId: filters.serviceId,
      }
    : {}),
});

// --------------------------------------------------
// Build trends query
// --------------------------------------------------

export const createAnalyticsTrendsQuery = (
  filters: AnalyticsFilterState,
): AnalyticsTrendsQuery => ({
  ...createAnalyticsQuery(filters),

  interval: filters.interval,
});

// --------------------------------------------------
// Normalize performance comparison state
// --------------------------------------------------

export const normalizeAnalyticsPerformanceState = (
  state: AnalyticsPerformanceState,
): AnalyticsPerformanceState => {
  const validSortField = ANALYTICS_SORT_FIELD_OPTIONS.some(
    (option) => option.value === state.sortBy,
  );

  const validSortOrder = ANALYTICS_SORT_ORDER_OPTIONS.some(
    (option) => option.value === state.sortOrder,
  );

  const validLimit =
    Number.isInteger(state.limit) &&
    state.limit >= 1 &&
    state.limit <= ANALYTICS_CONFIG.MAX_COMPARISON_LIMIT;

  return {
    sortBy: validSortField
      ? state.sortBy
      : DEFAULT_ANALYTICS_PERFORMANCE_STATE.sortBy,

    sortOrder: validSortOrder
      ? state.sortOrder
      : DEFAULT_ANALYTICS_PERFORMANCE_STATE.sortOrder,

    limit: validLimit ? state.limit : DEFAULT_ANALYTICS_PERFORMANCE_STATE.limit,
  };
};

// --------------------------------------------------
// Build performance comparison query
// --------------------------------------------------

export const createAnalyticsComparisonQuery = (
  filters: AnalyticsFilterState,
  performance: AnalyticsPerformanceState,
): AnalyticsComparisonQuery => ({
  ...createAnalyticsQuery(filters),

  ...normalizeAnalyticsPerformanceState(performance),
});

// --------------------------------------------------
// Compare filter states
// --------------------------------------------------

export const areAnalyticsFiltersEqual = (
  first: AnalyticsFilterState,
  second: AnalyticsFilterState,
): boolean =>
  first.range === second.range &&
  first.timezone === second.timezone &&
  first.startDate === second.startDate &&
  first.endDate === second.endDate &&
  first.queueId === second.queueId &&
  first.serviceId === second.serviceId &&
  first.interval === second.interval;

// --------------------------------------------------
// Count active optional filters
// --------------------------------------------------

export const countActiveAnalyticsFilters = (
  filters: AnalyticsFilterState,
): number => {
  let count = 0;

  if (filters.queueId) {
    count += 1;
  }

  if (filters.serviceId) {
    count += 1;
  }

  return count;
};
