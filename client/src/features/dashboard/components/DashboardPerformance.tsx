import { Ticket, CircleCheck, Clock3, ChartNoAxesCombined } from "lucide-react";

import { Link } from "react-router-dom";

import AnalyticsMetricCard from "../../analytics/components/AnalyticsMetricCard";

import type { AnalyticsDashboardResponse } from "../../analytics/types/analytics.types";

import {
  formatAnalyticsNumber,
  formatAnalyticsDuration,
  formatAnalyticsPercentage,
} from "../../analytics/utils/analytics-format.utils";

import { DASHBOARD_ROUTES } from "../constants/dashboard.constants";

interface DashboardPerformanceProps {
  data: AnalyticsDashboardResponse;
}

export default function DashboardPerformance({
  data,
}: DashboardPerformanceProps) {
  const { metrics, comparisons } = data;

  return (
    <section
      aria-labelledby="dashboard-performance-heading"
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dashboard-performance-heading"
            className="text-lg font-semibold text-gray-900 "
          >
            Business performance
          </h2>

          <p className="mt-1 text-sm text-gray-500 ">
            Ticket activity for the reporting period.
          </p>
        </div>

        <Link
          to={DASHBOARD_ROUTES.ANALYTICS}
          className="text-sm font-semibold text-primary-600 hover:underline "
        >
          View analytics
        </Link>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnalyticsMetricCard
          title="Total tickets"
          value={formatAnalyticsNumber(metrics.totalTickets)}
          icon={Ticket}
          description="Tickets created during the reporting period."
          accent="blue"
          comparison={comparisons.totalTickets}
          preference="neutral"
        />

        <AnalyticsMetricCard
          title="Completed tickets"
          value={formatAnalyticsNumber(metrics.completedTickets)}
          icon={CircleCheck}
          description="Tickets completed during the reporting period."
          accent="green"
          comparison={comparisons.completedTickets}
          preference="higher-is-better"
        />

        <AnalyticsMetricCard
          title="Average waiting time"
          value={
            metrics.averageWaitingTime.averageSeconds === null
              ? "Ã¢â‚¬â€"
              : formatAnalyticsDuration(
                  metrics.averageWaitingTime.averageSeconds,
                )
          }
          icon={Clock3}
          description="Average time customers waited before service started."
          accent="amber"
          comparison={comparisons.averageWaitingTime}
          preference="lower-is-better"
          sampleCount={metrics.averageWaitingTime.sampleCount}
          isUnavailable={metrics.averageWaitingTime.averageSeconds === null}
        />

        <AnalyticsMetricCard
          title="Completion rate"
          value={
            metrics.completionRate === null
              ? "Ã¢â‚¬â€"
              : formatAnalyticsPercentage(metrics.completionRate)
          }
          icon={ChartNoAxesCombined}
          description="Percentage of resolved tickets that were completed."
          accent="purple"
          comparison={comparisons.completionRate}
          preference="higher-is-better"
          comparisonDisplay="percentage-points"
          isUnavailable={metrics.completionRate === null}
        />
      </div>
    </section>
  );
}
