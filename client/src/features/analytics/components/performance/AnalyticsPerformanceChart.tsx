import { useMemo } from "react";

import { ChartNoAxesColumn } from "lucide-react";

import type { AnalyticsPerformanceResponse } from "../../types/analytics.types";

import type { AnalyticsPerformanceResourceType } from "../../types/analytics-performance.types";

import { getPerformanceMetricDefinition } from "../../constants/analytics-performance.constants";

import {
  createPerformanceChartData,
  getPerformanceChartMaximum,
  getPerformanceBarWidth,
  getPerformanceBarColor,
  getPerformanceMetricSampleCount,
  getPerformanceInactiveLabel,
  formatPerformanceMetric,
} from "../../utils/analytics-performance.utils";

interface AnalyticsPerformanceChartProps {
  data: AnalyticsPerformanceResponse;

  resourceType: AnalyticsPerformanceResourceType;
}

export default function AnalyticsPerformanceChart({
  data,
  resourceType,
}: AnalyticsPerformanceChartProps) {
  const metric = data.sortBy;

  const definition = getPerformanceMetricDefinition(metric);

  const points = useMemo(
    () => createPerformanceChartData(data.items, metric),
    [data.items, metric],
  );

  const maximum = useMemo(
    () => getPerformanceChartMaximum(points, metric),
    [points, metric],
  );

  const hasMeasurements = points.some(
    (point) => point.value !== null && Number.isFinite(point.value),
  );

  if (points.length === 0) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <ChartNoAxesColumn size={24} aria-hidden="true" />
        </div>

        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          No resources to compare
        </p>

        <p className="max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          No matching resources are available for the selected reporting
          filters.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4">
      {!hasMeasurements && (
        <div
          role="status"
          className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500 dark:bg-slate-800/50 dark:text-slate-400"
        >
          No eligible measurements are available for this metric during the
          selected reporting period.
        </div>
      )}

      <div
        role="list"
        aria-label={`${definition.label} comparison`}
        tabIndex={0}
        className="max-h-[560px] space-y-5 overflow-y-auto overscroll-contain py-2 pr-2 focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        {points.map((point) => {
          const width = getPerformanceBarWidth(point.value, maximum);

          const color = getPerformanceBarColor(resourceType, point.isActive);

          const formattedValue = formatPerformanceMetric(point.value, metric);

          const sampleCount = getPerformanceMetricSampleCount(
            point.item,
            metric,
          );

          return (
            <div key={point.id} role="listitem" className="min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="break-words text-sm font-medium text-slate-700 dark:text-slate-200">
                      {point.name}
                    </span>

                    {!point.isActive && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {getPerformanceInactiveLabel(resourceType)}
                      </span>
                    )}
                  </div>

                  {sampleCount !== null && (
                    <p className="mt-1 text-xs text-slate-400">
                      {sampleCount.toLocaleString()}{" "}
                      {sampleCount === 1 ? "sample" : "samples"}
                    </p>
                  )}
                </div>

                <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formattedValue}
                </span>
              </div>

              {/* Comparison bar */}

              <div
                aria-hidden="true"
                className="h-3 overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800"
              >
                <div
                  className="h-full rounded-md motion-safe:transition-[width] motion-safe:duration-300"
                  style={{
                    width: `${width}%`,
                    backgroundColor: color,
                  }}
                />
              </div>

              {point.value === null && (
                <p className="text-[11px] text-slate-400">
                  No measurement available
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Chart scale */}

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs tabular-nums text-slate-400 dark:border-slate-800">
        <span>{formatPerformanceMetric(0, metric)}</span>

        <span>{formatPerformanceMetric(maximum, metric)}</span>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        {definition.format === "percentage"
          ? "Percentage metrics use a fixed scale from 0% to 100%."
          : "Bar lengths are relative to the highest displayed value."}
      </p>
    </div>
  );
}
