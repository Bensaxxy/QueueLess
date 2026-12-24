import { useId } from "react";
import { CalendarDays } from "lucide-react";

import {
  ANALYTICS_DATE_RANGE_OPTIONS,
  ANALYTICS_CONFIG,
} from "../constants/analytics.constants";

import type { AnalyticsDateRange } from "../types/analytics.types";

import { getAnalyticsCalendarDate } from "../utils/analytics-date.utils";

interface AnalyticsDateRangeFilterProps {
  range: AnalyticsDateRange;
  timezone: string;
  startDate: string;
  endDate: string;
  calendarDays: number | null;

  rangeError?: string;
  startDateError?: string;
  endDateError?: string;
  dateRangeError?: string;

  onRangeChange: (range: AnalyticsDateRange) => void;

  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

const fieldClassName =
  "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

const errorClassName =
  "border-red-500 focus:border-red-500 focus:ring-red-500/10";

export default function AnalyticsDateRangeFilter({
  range,
  timezone,
  startDate,
  endDate,
  calendarDays,
  rangeError,
  startDateError,
  endDateError,
  dateRangeError,
  onRangeChange,
  onStartDateChange,
  onEndDateChange,
}: AnalyticsDateRangeFilterProps) {
  const id = useId();

  const today = getAnalyticsCalendarDate(timezone);

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <label
          htmlFor={`${id}-range`}
          className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          <CalendarDays size={15} aria-hidden="true" />
          Date range
        </label>

        <select
          id={`${id}-range`}
          value={range}
          onChange={(event) =>
            onRangeChange(event.target.value as AnalyticsDateRange)
          }
          aria-invalid={Boolean(rangeError)}
          aria-describedby={rangeError ? `${id}-range-error` : undefined}
          className={`${fieldClassName} ${rangeError ? errorClassName : ""}`}
        >
          {ANALYTICS_DATE_RANGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {rangeError && (
          <p id={`${id}-range-error`} className="text-xs text-red-600">
            {rangeError}
          </p>
        )}
      </div>

      {range === "custom" && (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={`${id}-start`}
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Start date
              </label>

              <input
                id={`${id}-start`}
                type="date"
                value={startDate}
                max={today}
                onChange={(event) => onStartDateChange(event.target.value)}
                aria-invalid={Boolean(startDateError || dateRangeError)}
                aria-describedby={
                  [
                    startDateError ? `${id}-start-error` : "",
                    dateRangeError ? `${id}-date-error` : "",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={`${fieldClassName} ${
                  startDateError || dateRangeError ? errorClassName : ""
                }`}
              />

              {startDateError && (
                <p id={`${id}-start-error`} className="text-xs text-red-600">
                  {startDateError}
                </p>
              )}
            </div>

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={`${id}-end`}
                className="text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                End date
              </label>

              <input
                id={`${id}-end`}
                type="date"
                value={endDate}
                min={startDate || undefined}
                max={today}
                onChange={(event) => onEndDateChange(event.target.value)}
                aria-invalid={Boolean(endDateError || dateRangeError)}
                aria-describedby={
                  [
                    endDateError ? `${id}-end-error` : "",
                    dateRangeError ? `${id}-date-error` : "",
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                className={`${fieldClassName} ${
                  endDateError || dateRangeError ? errorClassName : ""
                }`}
              />

              {endDateError && (
                <p id={`${id}-end-error`} className="text-xs text-red-600">
                  {endDateError}
                </p>
              )}
            </div>
          </div>

          {dateRangeError && (
            <p
              id={`${id}-date-error`}
              role="alert"
              className="text-xs text-red-600"
            >
              {dateRangeError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Maximum {ANALYTICS_CONFIG.MAX_DATE_RANGE_DAYS} days</span>

            {calendarDays !== null && (
              <span className="font-medium">
                {calendarDays} {calendarDays === 1 ? "day" : "days"} selected
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
