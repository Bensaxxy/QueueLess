import { useId, useState } from "react";

import {
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  Info,
  ChartNoAxesColumn,
} from "lucide-react";

import { ANALYTICS_INTERVAL_OPTIONS } from "../constants/analytics.constants";

import type { AnalyticsInterval } from "../types/analytics.types";

import type { useAnalyticsFilters } from "../hooks/useAnalyticsFilters";

import type { useAnalyticsResourceOptions } from "../hooks/useAnalyticsResourceOptions";

import AnalyticsDateRangeFilter from "./AnalyticsDateRangeFilter";
import AnalyticsResourceFilter from "./AnalyticsResourceFilter";
import AnalyticsTimezoneFilter from "./AnalyticsTimezoneFilter";

interface AnalyticsFiltersProps {
  filters: ReturnType<typeof useAnalyticsFilters>;

  resources: ReturnType<typeof useAnalyticsResourceOptions>;

  businessTimezone?: string | null;

  isResourceError?: boolean;

  onRetryResources?: () => void;
}

export default function AnalyticsFilters({
  filters,
  resources,
  businessTimezone,
  isResourceError = false,
  onRetryResources,
}: AnalyticsFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const id = useId();

  const {
    draftFilters,
    errors,
    draftValidation,
    calendarDays,
    activeFilterCount,
    hasPendingChanges,
  } = filters;

  const visibleErrors = {
    ...draftValidation.errors,
    ...errors,
  };

  const hasMissingResource =
    resources.isSelectedQueueMissing || resources.isSelectedServiceMissing;

  const canApply = filters.canApplyFilters && !hasMissingResource;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`${id}-content`}
        onClick={() => setIsExpanded((previous) => !previous)}
        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50 sm:px-5 dark:hover:bg-slate-800/50"
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={18}
            className="text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />

          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Reporting filters
          </h2>

          {activeFilterCount > 0 && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              {activeFilterCount}
            </span>
          )}
        </div>

        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-slate-400 transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <div id={`${id}-content`} hidden={!isExpanded}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();

            if (canApply) {
              filters.applyFilters();
            }
          }}
          className="border-t border-slate-100 p-4 sm:p-5 dark:border-slate-800"
        >
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnalyticsDateRangeFilter
              range={draftFilters.range}
              timezone={draftFilters.timezone}
              startDate={draftFilters.startDate}
              endDate={draftFilters.endDate}
              calendarDays={calendarDays}
              rangeError={visibleErrors.range}
              startDateError={visibleErrors.startDate}
              endDateError={visibleErrors.endDate}
              dateRangeError={visibleErrors.dateRange}
              onRangeChange={filters.setRange}
              onStartDateChange={filters.setStartDate}
              onEndDateChange={filters.setEndDate}
            />

            <AnalyticsTimezoneFilter
              value={draftFilters.timezone}
              businessTimezone={businessTimezone}
              error={visibleErrors.timezone}
              onChange={filters.setTimezone}
            />

            <AnalyticsResourceFilter
              type="queue"
              value={draftFilters.queueId}
              options={resources.queueOptions}
              isLoading={resources.isLoading}
              isComplete={resources.isComplete}
              error={
                visibleErrors.queueId ??
                (resources.isSelectedQueueMissing
                  ? "This queue is unavailable."
                  : undefined)
              }
              onChange={filters.setQueueId}
            />

            <AnalyticsResourceFilter
              type="service"
              value={draftFilters.serviceId}
              options={resources.serviceOptions}
              isLoading={resources.isLoading}
              isComplete={resources.isComplete}
              error={
                visibleErrors.serviceId ??
                (resources.isSelectedServiceMissing
                  ? "This service is unavailable."
                  : undefined)
              }
              onChange={filters.setServiceId}
            />

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor={`${id}-interval`}
                className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                <ChartNoAxesColumn size={15} aria-hidden="true" />
                Reporting interval
              </label>

              <select
                id={`${id}-interval`}
                value={draftFilters.interval}
                onChange={(event) =>
                  filters.setInterval(event.target.value as AnalyticsInterval)
                }
                aria-invalid={Boolean(visibleErrors.interval)}
                className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {ANALYTICS_INTERVAL_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={!filters.isIntervalAvailable(option.value)}
                  >
                    {option.label}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {visibleErrors.interval ??
                  "Controls how activity trends are grouped."}
              </p>
            </div>
          </div>

          {isResourceError && (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
            >
              <span>
                Some filter options could not be loaded. You can still view
                overall analytics.
              </span>

              {onRetryResources && (
                <button
                  type="button"
                  onClick={onRetryResources}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div aria-live="polite" className="min-w-0">
              {hasPendingChanges ? (
                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                  <Info size={15} className="shrink-0" aria-hidden="true" />

                  <span>You have unapplied filter changes.</span>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your reporting filters are up to date.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={filters.resetFilters}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset
              </button>

              {hasPendingChanges && (
                <button
                  type="button"
                  onClick={filters.discardChanges}
                  className="min-h-10 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Discard
                </button>
              )}

              <button
                type="submit"
                disabled={!canApply}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                Apply filters
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
