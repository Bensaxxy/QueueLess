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
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
              isVisible
                ? "border-gray-200 bg-white text-gray-700   "
                : "border-transparent bg-gray-100 text-gray-500  "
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
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-primary-600 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500  "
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