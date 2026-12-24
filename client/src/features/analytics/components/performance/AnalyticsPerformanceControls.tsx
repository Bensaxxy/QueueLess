import {
  BarChart3,
  Table2,
  RotateCcw,
} from "lucide-react";

import type {
  AnalyticsSortField,
  AnalyticsSortOrder,
} from "../../types/analytics.types";

import type {
  AnalyticsPerformanceController,
} from "../../hooks/useAnalyticsPerformance";

import {
  ANALYTICS_SORT_FIELD_OPTIONS,
} from "../../constants/analytics.constants";

import {
  ANALYTICS_PERFORMANCE_LIMITS,
  getPerformanceMetricDefinition,
} from "../../constants/analytics-performance.constants";

interface AnalyticsPerformanceControlsProps {
  controller: AnalyticsPerformanceController;
}

const selectClassName =
  "h-10 w-full min-w-0 rounded-lg border " +
  "border-gray-200 bg-white px-3 text-sm " +
  "text-gray-700 outline-none transition " +
  "focus:border-primary-500 focus:ring-2 " +
  "focus:ring-primary-500/20  " +
  " ";

export default function AnalyticsPerformanceControls({
  controller,
}: AnalyticsPerformanceControlsProps) {
  const {
    controls,
    setSortBy,
    setSortOrder,
    setLimit,
    setView,
    resetControls,
  } = controller;

  const definition =
    getPerformanceMetricDefinition(
      controls.sortBy,
    );

  return (
    <div className="space-y-4">

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* Comparison metric */}

        <label className="min-w-0 space-y-1.5">
          <span className="block text-xs font-medium text-gray-600 ">
            Compare by
          </span>

          <select
            value={controls.sortBy}
            onChange={(event) =>
              setSortBy(
                event.target.value as AnalyticsSortField,
              )
            }
            className={selectClassName}
          >
            {ANALYTICS_SORT_FIELD_OPTIONS.map(
              (option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </select>
        </label>

        {/* Sort order */}

        <label className="min-w-0 space-y-1.5">
          <span className="block text-xs font-medium text-gray-600 ">
            Sort order
          </span>

          <select
            value={controls.sortOrder}
            onChange={(event) =>
              setSortOrder(
                event.target.value as AnalyticsSortOrder,
              )
            }
            className={selectClassName}
          >
            <option value="desc">
              Highest first
            </option>

            <option value="asc">
              Lowest first
            </option>
          </select>
        </label>
      </div>

      {/* Metric description */}

      <p className="text-xs leading-relaxed text-gray-500 ">
        {definition.description}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">

        {/* Chart and table switcher */}

        <div
          role="group"
          aria-label="Performance report view"
          className="inline-flex rounded-lg bg-gray-100 p-1 "
        >
          <button
            type="button"
            aria-pressed={controls.view === "chart"}
            onClick={() => setView("chart")}
            className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-primary-500 ${
              controls.view === "chart"
                ? "bg-white text-gray-900 shadow-sm  "
                : "text-gray-500 "
            }`}
          >
            <BarChart3
              size={15}
              aria-hidden="true"
            />

            Chart
          </button>

          <button
            type="button"
            aria-pressed={controls.view === "table"}
            onClick={() => setView("table")}
            className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-primary-500 ${
              controls.view === "table"
                ? "bg-white text-gray-900 shadow-sm  "
                : "text-gray-500 "
            }`}
          >
            <Table2
              size={15}
              aria-hidden="true"
            />

            Table
          </button>
        </div>

        <div className="flex items-center gap-2">

          {/* Result limit */}

          <select
            aria-label="Number of resources to display"
            value={controls.limit}
            onChange={(event) =>
              setLimit(Number(event.target.value))
            }
            className={`${selectClassName} w-auto`}
          >
            {ANALYTICS_PERFORMANCE_LIMITS.map(
              (limit) => (
                <option
                  key={limit}
                  value={limit}
                >
                  Show {limit}
                </option>
              ),
            )}
          </select>

          {/* Reset comparison controls */}

          <button
            type="button"
            title="Reset comparison controls"
            aria-label="Reset comparison controls"
            onClick={resetControls}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-primary-500   "
          >
            <RotateCcw
              size={16}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}