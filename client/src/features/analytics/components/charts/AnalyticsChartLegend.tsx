import {
  RotateCcw,
} from "lucide-react";

import type {
  AnalyticsChartSeries,
} from "../../types/analytics-chart.types";

interface AnalyticsChartLegendProps<
  T extends string,
> {
  series: readonly AnalyticsChartSeries<T>[];

  visibleSeries: readonly T[];

  onToggle: (key: T) => void;

  onReset?: () => void;
}

export default function AnalyticsChartLegend<
  T extends string,
>({
  series,
  visibleSeries,
  onToggle,
  onReset,
}: AnalyticsChartLegendProps<T>) {
  const hasHiddenSeries =
    visibleSeries.length < series.length;

  return (
    <div
      role="group"
      aria-label="Visible chart metrics"
      className="flex flex-wrap items-center gap-2"
    >
      {series.map((item) => {
        const isVisible =
          visibleSeries.includes(item.key);

        const isLastVisible =
          isVisible &&
          visibleSeries.length === 1;

        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={isVisible}
            disabled={isLastVisible}
            title={
              isLastVisible
                ? "At least one metric must remain visible."
                : item.description
            }
            onClick={() => onToggle(item.key)}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isVisible
                ? "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                : "border-transparent bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500"
            }`}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: item.color,
                opacity: isVisible ? 1 : 0.3,
              }}
            />

            <span
              className={
                isVisible
                  ? ""
                  : "line-through"
              }
            >
              {item.label}
            </span>
          </button>
        );
      })}

      {hasHiddenSeries && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400 dark:hover:bg-blue-500/10"
        >
          <RotateCcw
            size={13}
            aria-hidden="true"
          />

          Show all
        </button>
      )}
    </div>
  );
}