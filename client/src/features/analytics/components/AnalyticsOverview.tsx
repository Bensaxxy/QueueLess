import { Info } from "lucide-react";

import type { AnalyticsOverviewResponse } from "../types/analytics.types";

import AnalyticsKpiGrid from "./AnalyticsKpiGrid";
import AnalyticsLiveActivity from "./AnalyticsLiveActivity";
import AnalyticsQueueSummary from "./AnalyticsQueueSummary";

interface AnalyticsOverviewProps {
  data: AnalyticsOverviewResponse;

  isStale?: boolean;
}

export default function AnalyticsOverview({
  data,
  isStale = false,
}: AnalyticsOverviewProps) {
  const { metrics, previousMetrics, comparisons, liveActivity, queues } = data;

  const hasHistoricalActivity =
    metrics.totalTickets > 0 ||
    metrics.startedTickets > 0 ||
    metrics.completedTickets > 0 ||
    metrics.cancelledTickets > 0;

  return (
    <div className="min-w-0 space-y-6">
      {!hasHistoricalActivity && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <Info size={18} aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              No historical activity
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              No ticket arrivals, service starts, completions or cancellations
              were recorded for the selected reporting period and resource
              filters. Try selecting another reporting period.
            </p>
          </div>
        </div>
      )}

      <AnalyticsKpiGrid
        metrics={metrics}
        previousMetrics={previousMetrics}
        comparisons={comparisons}
      />

      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
        <AnalyticsLiveActivity activity={liveActivity} isStale={isStale} />

        <AnalyticsQueueSummary queues={queues} />
      </div>
    </div>
  );
}
