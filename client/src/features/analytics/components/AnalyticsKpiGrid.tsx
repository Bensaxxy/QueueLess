import {
  Ticket,
  PlayCircle,
  CircleCheck,
  CircleX,
  Clock3,
  Timer,
  Hourglass,
  ChartNoAxesCombined,
  Percent,
} from "lucide-react";

import type {
  AnalyticsOverviewResponse,
  AnalyticsDurationMetric,
} from "../types/analytics.types";

import {
  ANALYTICS_EMPTY_VALUE,
  formatAnalyticsNumber,
  formatAnalyticsPercentage,
  formatAnalyticsDurationMetric,
} from "../utils/analytics-format.utils";

import AnalyticsMetricCard from "./AnalyticsMetricCard";

interface AnalyticsKpiGridProps {
  metrics: AnalyticsOverviewResponse["metrics"];

  previousMetrics: AnalyticsOverviewResponse["previousMetrics"];

  comparisons: AnalyticsOverviewResponse["comparisons"];
}

const formatDuration = (metric: AnalyticsDurationMetric): string => {
  if (metric.averageSeconds === null) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return formatAnalyticsDurationMetric(metric);
};

const formatRate = (value: number | null): string => {
  if (value === null) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return formatAnalyticsPercentage(value);
};

export default function AnalyticsKpiGrid({
  metrics,
  previousMetrics,
  comparisons,
}: AnalyticsKpiGridProps) {
  return (
    <section
      aria-labelledby="analytics-performance-heading"
      className="space-y-4"
    >
      <div>
        <h2
          id="analytics-performance-heading"
          className="text-lg font-semibold text-gray-900 "
        >
          Performance overview
        </h2>

        <p className="mt-1 text-sm text-gray-500 ">
          Business performance for the selected reporting period.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {/* Total tickets */}

        <AnalyticsMetricCard
          title="Total tickets"
          value={formatAnalyticsNumber(metrics.totalTickets)}
          icon={Ticket}
          accent="blue"
          description="Tickets originally created within the selected reporting period."
          comparison={comparisons.totalTickets}
          preference="neutral"
          previousValueLabel={formatAnalyticsNumber(
            previousMetrics.totalTickets,
          )}
        />

        {/* Started tickets */}

        <AnalyticsMetricCard
          title="Started tickets"
          value={formatAnalyticsNumber(metrics.startedTickets)}
          icon={PlayCircle}
          accent="purple"
          description="Tickets whose retained service start occurred within the selected reporting period."
          comparison={comparisons.startedTickets}
          preference="neutral"
          previousValueLabel={formatAnalyticsNumber(
            previousMetrics.startedTickets,
          )}
        />

        {/* Completed tickets */}

        <AnalyticsMetricCard
          title="Completed tickets"
          value={formatAnalyticsNumber(metrics.completedTickets)}
          icon={CircleCheck}
          accent="green"
          description="Tickets completed within the selected reporting period, regardless of their original arrival date."
          comparison={comparisons.completedTickets}
          preference="higher-is-better"
          previousValueLabel={formatAnalyticsNumber(
            previousMetrics.completedTickets,
          )}
        />

        {/* Cancelled tickets */}

        <AnalyticsMetricCard
          title="Cancelled tickets"
          value={formatAnalyticsNumber(metrics.cancelledTickets)}
          icon={CircleX}
          accent="red"
          description="Tickets cancelled within the selected reporting period."
          comparison={comparisons.cancelledTickets}
          preference="lower-is-better"
          previousValueLabel={formatAnalyticsNumber(
            previousMetrics.cancelledTickets,
          )}
        />

        {/* Average waiting time */}

        <AnalyticsMetricCard
          title="Average waiting time"
          value={formatDuration(metrics.averageWaitingTime)}
          icon={Clock3}
          accent="amber"
          description="Average time from the latest queue entry to service start, for tickets started during the reporting period."
          comparison={comparisons.averageWaitingTime}
          preference="lower-is-better"
          previousValueLabel={formatDuration(
            previousMetrics.averageWaitingTime,
          )}
          sampleCount={metrics.averageWaitingTime.sampleCount}
          isUnavailable={metrics.averageWaitingTime.averageSeconds === null}
          unavailableMessage="No tickets started during this reporting period."
        />

        {/* Average service time */}

        <AnalyticsMetricCard
          title="Average service time"
          value={formatDuration(metrics.averageServiceTime)}
          icon={Timer}
          accent="blue"
          description="Average time between service start and completion, for tickets completed during the reporting period."
          comparison={comparisons.averageServiceTime}
          preference="neutral"
          previousValueLabel={formatDuration(
            previousMetrics.averageServiceTime,
          )}
          sampleCount={metrics.averageServiceTime.sampleCount}
          isUnavailable={metrics.averageServiceTime.averageSeconds === null}
          unavailableMessage="No tickets completed during this reporting period."
        />

        {/* Average turnaround time */}

        <AnalyticsMetricCard
          title="Average turnaround time"
          value={formatDuration(metrics.averageTurnaroundTime)}
          icon={Hourglass}
          accent="purple"
          description="Average time from original ticket arrival to completion, including any retained waiting and requeue time."
          comparison={comparisons.averageTurnaroundTime}
          preference="lower-is-better"
          previousValueLabel={formatDuration(
            previousMetrics.averageTurnaroundTime,
          )}
          sampleCount={metrics.averageTurnaroundTime.sampleCount}
          isUnavailable={metrics.averageTurnaroundTime.averageSeconds === null}
          unavailableMessage="No tickets completed during this reporting period."
        />

        {/* Completion rate */}

        <AnalyticsMetricCard
          title="Completion rate"
          value={formatRate(metrics.completionRate)}
          icon={ChartNoAxesCombined}
          accent="green"
          description="Completed tickets divided by the total number of completed and cancelled tickets during the reporting period."
          comparison={comparisons.completionRate}
          preference="higher-is-better"
          comparisonDisplay="percentage-points"
          previousValueLabel={formatRate(previousMetrics.completionRate)}
          isUnavailable={metrics.completionRate === null}
          sampleCount={metrics.resolvedTickets}
          unavailableMessage="No completed or cancelled tickets during this reporting period."
        />

        {/* Cancellation rate */}

        <AnalyticsMetricCard
          title="Cancellation rate"
          value={formatRate(metrics.cancellationRate)}
          icon={Percent}
          accent="red"
          description="Cancelled tickets divided by the total number of completed and cancelled tickets during the reporting period."
          comparison={comparisons.cancellationRate}
          preference="lower-is-better"
          comparisonDisplay="percentage-points"
          previousValueLabel={formatRate(previousMetrics.cancellationRate)}
          isUnavailable={metrics.cancellationRate === null}
          sampleCount={metrics.resolvedTickets}
          unavailableMessage="No completed or cancelled tickets during this reporting period."
        />
      </div>

      <p className="text-xs leading-relaxed text-gray-500 ">
        Ticket arrivals, service starts, completions and cancellations are
        counted using their respective event dates. Therefore, tickets completed
        during a reporting period may have arrived before that period.
      </p>
    </section>
  );
}
