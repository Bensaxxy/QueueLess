import {
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import type {
  AnalyticsMetricComparison as MetricComparison,
} from "../types/analytics.types";

import {
  getAnalyticsComparisonPresentation,
  type AnalyticsMetricPreference,
  type AnalyticsComparisonDisplay,
  type AnalyticsComparisonTone,
} from "../utils/analytics-comparison.utils";

interface AnalyticsMetricComparisonProps {
  comparison: MetricComparison;

  preference?: AnalyticsMetricPreference;

  display?: AnalyticsComparisonDisplay;

  previousValueLabel?: string;
}

const toneClasses: Record<
  AnalyticsComparisonTone,
  string
> = {
  positive:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",

  negative:
    "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",

  neutral:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

export default function AnalyticsMetricComparison({
  comparison,
  preference = "neutral",
  display = "relative",
  previousValueLabel,
}: AnalyticsMetricComparisonProps) {
  const presentation =
    getAnalyticsComparisonPresentation(
      comparison,
      preference,
      display,
    );

  const Icon =
    comparison.direction === "increase"
      ? TrendingUp
      : comparison.direction === "decrease"
        ? TrendingDown
        : Minus;

  const hasComparison =
    comparison.direction !== "unavailable";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          title={presentation.description}
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${toneClasses[presentation.tone]}`}
        >
          <Icon
            size={13}
            aria-hidden="true"
          />

          {presentation.label}
        </span>

        {hasComparison && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            vs previous period
          </span>
        )}
      </div>

      {comparison.previous !== null &&
        previousValueLabel !== undefined && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Previously{" "}
            <span className="font-medium tabular-nums text-slate-700 dark:text-slate-300">
              {previousValueLabel}
            </span>
          </p>
        )}
    </div>
  );
}