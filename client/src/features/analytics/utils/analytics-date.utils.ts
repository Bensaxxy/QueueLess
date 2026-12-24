import {
  ANALYTICS_CONFIG,
  ANALYTICS_BUCKET_LIMITS,
} from "../constants/analytics.constants";

import type {
  AnalyticsDateRange,
  AnalyticsInterval,
} from "../types/analytics.types";

// --------------------------------------------------
// Calendar date constants
// --------------------------------------------------

const CALENDAR_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const MILLISECONDS_PER_DAY = 86_400_000;

// --------------------------------------------------
// Custom date validation result
// --------------------------------------------------

export interface AnalyticsDateValidationResult {
  isValid: boolean;
  startDateError: string | null;
  endDateError: string | null;
  rangeError: string | null;
  calendarDays: number | null;
}

// --------------------------------------------------
// Validate timezone
// --------------------------------------------------

export const isValidAnalyticsTimezone = (timezone: string): boolean => {
  if (!timezone || timezone.length > ANALYTICS_CONFIG.MAX_TIMEZONE_LENGTH) {
    return false;
  }

  // Reject numeric UTC offsets and other values
  // that are not supported IANA timezone names.

  if (!/^[A-Za-z][A-Za-z0-9_+\-/]*$/.test(timezone)) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
    });

    return true;
  } catch {
    return false;
  }
};

// --------------------------------------------------
// Detect browser timezone
// --------------------------------------------------

export const getBrowserAnalyticsTimezone = (): string => {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (isValidAnalyticsTimezone(timezone)) {
      return timezone;
    }
  } catch {
    // Fall back to UTC.
  }

  return ANALYTICS_CONFIG.DEFAULT_TIMEZONE;
};

// --------------------------------------------------
// Resolve reporting timezone
// --------------------------------------------------

export const resolveAnalyticsTimezone = (
  businessTimezone?: string | null,
): string => {
  if (businessTimezone && isValidAnalyticsTimezone(businessTimezone)) {
    return businessTimezone;
  }

  return getBrowserAnalyticsTimezone();
};

// --------------------------------------------------
// Parse calendar date
// --------------------------------------------------

export const parseAnalyticsCalendarDate = (value: string): Date | null => {
  if (!CALENDAR_DATE_PATTERN.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
};

// --------------------------------------------------
// Validate calendar date
// --------------------------------------------------

export const isValidAnalyticsCalendarDate = (value: string): boolean =>
  parseAnalyticsCalendarDate(value) !== null;

// --------------------------------------------------
// Get calendar date in reporting timezone
// --------------------------------------------------

export const getAnalyticsCalendarDate = (
  timezone: string,
  referenceDate = new Date(),
): string => {
  const resolvedTimezone = isValidAnalyticsTimezone(timezone)
    ? timezone
    : ANALYTICS_CONFIG.DEFAULT_TIMEZONE;

  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: resolvedTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(referenceDate);

  const year = parts.find((part) => part.type === "year")?.value;

  const month = parts.find((part) => part.type === "month")?.value;

  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Unable to resolve analytics calendar date.");
  }

  return `${year}-${month}-${day}`;
};

// --------------------------------------------------
// Add calendar days
// --------------------------------------------------

export const addAnalyticsCalendarDays = (
  value: string,
  days: number,
): string => {
  const date = parseAnalyticsCalendarDate(value);

  if (!date || !Number.isInteger(days)) {
    throw new Error("Invalid analytics calendar date or day offset.");
  }

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

// --------------------------------------------------
// Calculate inclusive calendar days
// --------------------------------------------------

export const getAnalyticsCalendarDays = (
  startDate: string,
  endDate: string,
): number | null => {
  const start = parseAnalyticsCalendarDate(startDate);

  const end = parseAnalyticsCalendarDate(endDate);

  if (!start || !end) {
    return null;
  }

  const difference = end.getTime() - start.getTime();

  if (difference < 0) {
    return null;
  }

  return difference / MILLISECONDS_PER_DAY + 1;
};

// --------------------------------------------------
// Validate custom reporting dates
// --------------------------------------------------

export const validateAnalyticsCustomDates = (
  startDate: string,
  endDate: string,
  timezone: string,
  referenceDate = new Date(),
): AnalyticsDateValidationResult => {
  let startDateError: string | null = null;
  let endDateError: string | null = null;
  let rangeError: string | null = null;

  if (!startDate) {
    startDateError = "Select a start date.";
  } else if (!isValidAnalyticsCalendarDate(startDate)) {
    startDateError = "Enter a valid start date.";
  }

  if (!endDate) {
    endDateError = "Select an end date.";
  } else if (!isValidAnalyticsCalendarDate(endDate)) {
    endDateError = "Enter a valid end date.";
  }

  if (startDateError || endDateError) {
    return {
      isValid: false,
      startDateError,
      endDateError,
      rangeError,
      calendarDays: null,
    };
  }

  const today = getAnalyticsCalendarDate(timezone, referenceDate);

  if (startDate > today) {
    startDateError = "Start date cannot be in the future.";
  }

  if (endDate > today) {
    endDateError = "End date cannot be in the future.";
  }

  if (startDate > endDate) {
    rangeError = "End date must be on or after the start date.";
  }

  const calendarDays = getAnalyticsCalendarDays(startDate, endDate);

  if (
    calendarDays !== null &&
    calendarDays > ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS
  ) {
    rangeError = `Select a reporting period of no more than ${ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS} days.`;
  }

  return {
    isValid: !startDateError && !endDateError && !rangeError,

    startDateError,
    endDateError,
    rangeError,
    calendarDays,
  };
};

// --------------------------------------------------
// Resolve calendar days for reporting range
// --------------------------------------------------

export const getAnalyticsRangeCalendarDays = (
  range: AnalyticsDateRange,
  timezone: string,
  startDate?: string,
  endDate?: string,
  referenceDate = new Date(),
): number | null => {
  const today = getAnalyticsCalendarDate(timezone, referenceDate);

  const date = parseAnalyticsCalendarDate(today);

  if (!date) {
    return null;
  }

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  switch (range) {
    case "today":
    case "yesterday":
      return 1;

    case "last_7_days":
      return 7;

    case "last_30_days":
      return 30;

    case "last_90_days":
      return 90;

    case "this_month":
      return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    case "last_month":
      return new Date(Date.UTC(year, month, 0)).getUTCDate();

    case "this_year":
      return (
        (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / MILLISECONDS_PER_DAY
      );

    case "custom":
      return getAnalyticsCalendarDays(startDate ?? "", endDate ?? "");
  }
};

// --------------------------------------------------
// Check reporting interval availability
// --------------------------------------------------

export const isAnalyticsIntervalAvailable = (
  interval: AnalyticsInterval,
  calendarDays: number | null,
): boolean => {
  if (interval === "auto") {
    return true;
  }

  if (calendarDays === null || calendarDays < 1) {
    return false;
  }

  switch (interval) {
    case "hour":
      // Restrict hourly reporting to one calendar
      // day to avoid exceeding the bucket limit
      // during daylight-saving transitions.

      return calendarDays === 1;

    case "day":
      return calendarDays <= ANALYTICS_BUCKET_LIMITS.day;

    case "week":
      return Math.ceil((calendarDays + 6) / 7) <= ANALYTICS_BUCKET_LIMITS.week;

    case "month":
      return calendarDays <= ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS;
  }
};

// --------------------------------------------------
// Resolve supported reporting interval
// --------------------------------------------------

export const resolveSupportedAnalyticsInterval = (
  interval: AnalyticsInterval,
  calendarDays: number | null,
): AnalyticsInterval => {
  return isAnalyticsIntervalAvailable(interval, calendarDays)
    ? interval
    : "auto";
};

// --------------------------------------------------
// Default custom reporting dates
// --------------------------------------------------

export const getDefaultAnalyticsCustomDates = (
  timezone: string,
  referenceDate = new Date(),
) => {
  const endDate = getAnalyticsCalendarDate(timezone, referenceDate);

  return {
    startDate: addAnalyticsCalendarDays(endDate, -6),
    endDate,
  };
};
