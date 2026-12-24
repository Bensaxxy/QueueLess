import {
  Ticket,
  CircleCheck,
  Clock3,
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import { Link } from "react-router-dom";

import type { AnalyticsDashboardResponse } from "../../analytics/types/analytics.types";

import { ANALYTICS_METRIC_DEFINITIONS } from "../../analytics/constants/analytics.constants";

import {
  formatAnalyticsNumber,
  formatAnalyticsPercentage,
  formatAnalyticsDurationMetric,
  formatAnalyticsSampleCount,
} from "../../analytics/utils/analytics-format.utils";

import { getAnalyticsComparisonPresentation } from "../../analytics/utils/analytics-comparison.utils";

import {
  DASHBOARD_PRIMARY_METRICS,
  DASHBOARD_CARD_CLASS,
  DASHBOARD_ROUTES,
} from "../constants/dashboard.constants";

interface DashboardPerformanceProps {
  data: AnalyticsDashboardResponse;
}

const METRIC_ICONS = {
  totalTickets: Ticket,
  completedTickets: CircleCheck,
  averageWaitingTime: Clock3,
  completionRate: ChartNoAxesCombined,
};

const SENTIMENT_CLASSES = {
  positive: "text-emerald-600 dark:text-emerald-400",

  negative: "text-red-600 dark:text-red-400",

  neutral: "text-slate-500 dark:text-slate-400",

  unavailable: "text-slate-400 dark:text-slate-500",
};

export default function DashboardPerformance({
  data,
}: DashboardPerformanceProps) {
  const values = {
    totalTickets: formatAnalyticsNumber(data.metrics.totalTickets),

    completedTickets: formatAnalyticsNumber(data.metrics.completedTickets),

    averageWaitingTime: formatAnalyticsDurationMetric(
      data.metrics.averageWaitingTime,
    ),

    completionRate: formatAnalyticsPercentage(data.metrics.completionRate),
  };

  return (
    <section
      aria-labelledby="dashboard-performance-heading"
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dashboard-performance-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Business performance
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ticket activity for the reporting period.
          </p>
        </div>

        <Link
          to={DASHBOARD_ROUTES.ANALYTICS}
          className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          View analytics
        </Link>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_PRIMARY_METRICS.map((key) => {
          const definition = ANALYTICS_METRIC_DEFINITIONS[key];

          const Icon = METRIC_ICONS[key];

          const metricComparison = data.comparisons[key];

          const comparison = getAnalyticsComparisonPresentation(
            metricComparison,
            definition.preference === "higher"
              ? "higher-is-better"
              : definition.preference === "lower"
                ? "lower-is-better"
                : "neutral",
            definition.format === "percentage"
              ? "percentage-points"
              : "relative",
          );

          const ComparisonIcon =
            metricComparison.direction === "increase"
              ? TrendingUp
              : metricComparison.direction === "decrease"
                ? TrendingDown
                : Minus;

          return (
            <article
              key={key}
              className={`${DASHBOARD_CARD_CLASS} flex flex-col gap-4`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {definition.label}
                </p>

                <div className="shrink-0 rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <Icon size={20} aria-hidden="true" />
                </div>
              </div>

              <p className="break-words text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {values[key]}
              </p>

              {key === "averageWaitingTime" && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatAnalyticsSampleCount(
                    data.metrics.averageWaitingTime.sampleCount,
                  )}
                </p>
              )}

              <div title={comparison.description} className="mt-auto space-y-1">
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    SENTIMENT_CLASSES[comparison.tone]
                  }`}
                >
                  <ComparisonIcon size={15} aria-hidden="true" />

                  <span>{comparison.label}</span>
                </div>

                {metricComparison.direction !== "unavailable" && (
                  <p className="text-xs text-slate-400">vs. previous period</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
