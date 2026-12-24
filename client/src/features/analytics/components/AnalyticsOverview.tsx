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
          className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4  "
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600  ">
            <Info size={18} aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900 ">
              No historical activity
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-gray-500 ">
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
