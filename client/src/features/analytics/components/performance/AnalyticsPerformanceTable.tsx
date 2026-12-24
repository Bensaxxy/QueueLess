import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import type {
  AnalyticsPerformanceResponse,
  AnalyticsSortField,
} from "../../types/analytics.types";

import type {
  AnalyticsPerformanceResourceType,
  AnalyticsPerformanceColumn,
} from "../../types/analytics-performance.types";

import {
  ANALYTICS_PERFORMANCE_TABLE_COLUMNS,
  getPerformanceMetricDefinition,
} from "../../constants/analytics-performance.constants";

import {
  getPerformanceMetricValue,
  getPerformanceMetricSampleCount,
  getPerformanceInactiveLabel,
  formatPerformanceMetric,
} from "../../utils/analytics-performance.utils";

interface AnalyticsPerformanceTableProps {
  data: AnalyticsPerformanceResponse;

  resourceType: AnalyticsPerformanceResourceType;

  onSort: (metric: AnalyticsSortField) => void;
}

export default function AnalyticsPerformanceTable({
  data,
  resourceType,
  onSort,
}: AnalyticsPerformanceTableProps) {
  const columns: AnalyticsPerformanceColumn[] = [
    ...ANALYTICS_PERFORMANCE_TABLE_COLUMNS,
  ];

  const hasSelectedColumn = columns.some(
    (column) => column.key === data.sortBy,
  );

  if (!hasSelectedColumn) {
    columns.push({
      key: data.sortBy,

      label: getPerformanceMetricDefinition(data.sortBy).label,
    });
  }

  const resourceLabel = resourceType === "queue" ? "Queue" : "Service";

  if (data.items.length === 0) {
    return (
      <div className="flex min-h-56 items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-400">
        No matching resources are available for the selected reporting filters.
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={`${resourceLabel} performance table`}
      tabIndex={0}
      className="max-h-[560px] w-full min-w-0 overflow-auto rounded-lg border border-slate-200 focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-slate-800"
    >
      <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
        <caption className="sr-only">
          {resourceLabel} performance metrics for the selected reporting period.
        </caption>

        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 top-0 z-30 min-w-44 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
            >
              {resourceLabel}
            </th>

            {columns.map((column) => {
              const isSorted = data.sortBy === column.key;

              const SortIcon = !isSorted
                ? ArrowUpDown
                : data.sortOrder === "asc"
                  ? ArrowUp
                  : ArrowDown;

              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    isSorted
                      ? data.sortOrder === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className="sticky top-0 z-20 whitespace-nowrap border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onSort(column.key)}
                    className={`inline-flex w-full items-center justify-end gap-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-blue-500 ${
                      isSorted
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {column.label}

                    <SortIcon size={13} aria-hidden="true" />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {data.items.map((item) => (
            <tr key={item.id} className="group">
              <th
                scope="row"
                className="sticky left-0 z-10 min-w-44 max-w-56 border-b border-slate-100 bg-white px-4 py-4 text-left font-normal group-hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:group-hover:bg-slate-800"
              >
                <p className="break-words text-sm font-medium text-slate-800 dark:text-slate-200">
                  {item.name}
                </p>

                {!item.isActive && (
                  <span className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {getPerformanceInactiveLabel(resourceType)}
                  </span>
                )}
              </th>

              {columns.map((column) => {
                const value = getPerformanceMetricValue(item, column.key);

                const sampleCount = getPerformanceMetricSampleCount(
                  item,
                  column.key,
                );

                return (
                  <td
                    key={column.key}
                    className="whitespace-nowrap border-b border-slate-100 px-4 py-4 text-right group-hover:bg-slate-50 dark:border-slate-800 dark:group-hover:bg-slate-800"
                  >
                    <span
                      className={`text-sm tabular-nums ${
                        value === null
                          ? "text-slate-400"
                          : "font-medium text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {formatPerformanceMetric(value, column.key)}
                    </span>

                    {sampleCount !== null && (
                      <p className="mt-1 text-[10px] text-slate-400">
                        {sampleCount.toLocaleString()}{" "}
                        {sampleCount === 1 ? "sample" : "samples"}
                      </p>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
