import type {
  AnalyticsChartValueType,
  AnalyticsTooltipEntry,
} from "../../types/analytics-chart.types";

import {
  formatAnalyticsChartValue,
} from "../../utils/analytics-chart.utils";

interface AnalyticsChartTooltipProps {
  active?: boolean;

  label?: string;

  entries: readonly AnalyticsTooltipEntry[];

  valueType?: AnalyticsChartValueType;
}

export default function AnalyticsChartTooltip({
  active = false,
  label,
  entries,
  valueType = "number",
}: AnalyticsChartTooltipProps) {
  if (!active || entries.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none min-w-44 max-w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
      {label && (
        <p className="mb-3 border-b border-slate-100 pb-2 text-xs font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
          {label}
        </p>
      )}

      <div className="space-y-3">
        {entries.map((entry) => (
          <div key={entry.key}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      entry.color,
                  }}
                />

                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {entry.label}
                </span>
              </div>

              <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatAnalyticsChartValue(
                  entry.value,
                  valueType,
                )}
              </span>
            </div>

            {entry.sampleCount !== undefined && (
              <p className="mt-1 pl-4 text-[11px] text-slate-500 dark:text-slate-400">
                {entry.sampleCount === 0
                  ? "No samples"
                  : `${entry.sampleCount.toLocaleString()} ${
                      entry.sampleCount === 1
                        ? "sample"
                        : "samples"
                    }`}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}