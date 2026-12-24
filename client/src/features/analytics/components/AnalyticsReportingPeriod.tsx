import { CalendarDays, Clock3, Info } from "lucide-react";

import type { AnalyticsMetadata } from "../types/analytics.types";

import {
  formatAnalyticsRangeLabel,
  formatAnalyticsReportingPeriod,
  formatAnalyticsPreviousPeriod,
  formatAnalyticsUpdatedAt,
} from "../utils/analytics-format.utils";

interface AnalyticsReportingPeriodProps {
  metadata: AnalyticsMetadata;
  isFetching?: boolean;
  isStale?: boolean;
}

export default function AnalyticsReportingPeriod({
  metadata,
  isFetching = false,
  isStale = false,
}: AnalyticsReportingPeriodProps) {
  return (
    <section aria-label="Current reporting period" className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CalendarDays
              size={16}
              className="text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />

            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {formatAnalyticsRangeLabel(metadata.range)}
            </h2>

            <span className="text-sm text-slate-600 dark:text-slate-300">
              {formatAnalyticsReportingPeriod(metadata)}
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compared with {formatAnalyticsPreviousPeriod(metadata)}
          </p>
        </div>

        <div
          aria-live="polite"
          className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Clock3 size={14} aria-hidden="true" />

          <span>
            {isFetching
              ? "Updating analytics..."
              : `${
                  isStale ? "Last available report" : "Updated"
                }: ${formatAnalyticsUpdatedAt(
                  metadata.generatedAt,
                  metadata.timezone,
                )}`}
          </span>
        </div>
      </div>

      {metadata.isPartialPeriod && (
        <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2.5 text-xs leading-relaxed text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/5 dark:text-blue-300">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />

          <p>
            The current reporting period is still in progress. Comparisons use
            the corresponding elapsed portion of the previous reporting period,
            where available.
          </p>
        </div>
      )}
    </section>
  );
}
