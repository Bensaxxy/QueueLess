import {
  useState,
} from "react";

import {
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import type {
  AnalyticsQuery,
  AnalyticsInterval,
  AnalyticsTrendsQuery,
} from "../types/analytics.types";

import {
  ANALYTICS_CHART_INTERVAL_OPTIONS,
} from "../constants/analytics-chart.constants";

import {
  useAnalyticsTrends,
} from "../hooks/useAnalyticsTrends";

import AnalyticsSkeleton from "./AnalyticsSkeleton";
import AnalyticsErrorState from "./AnalyticsErrorState";

import AnalyticsActivityTrendChart from "./charts/AnalyticsActivityTrendChart";
import AnalyticsDurationTrendChart from "./charts/AnalyticsDurationTrendChart";

interface AnalyticsTrendsSectionProps {
  businessId: string;

  query: AnalyticsQuery;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

export default function AnalyticsTrendsSection({
  businessId,
  query,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsTrendsSectionProps) {
  const [interval, setInterval] =
    useState<AnalyticsInterval>("auto");

  const trendsQuery: AnalyticsTrendsQuery = {
    ...query,
    interval,
  };

  const trends = useAnalyticsTrends(
    businessId,
    trendsQuery,
  );

  const data = trends.data;

  const isStale =
    trends.isError ||
    trends.isPaused;

  const isInitialLoading =
    !data && trends.isPending;

  const isInitialError =
    !data && trends.isError;

  const handleIntervalChange = (
    value: string,
  ) => {
    const option =
      ANALYTICS_CHART_INTERVAL_OPTIONS.find(
        (item) => item.value === value,
      );

    if (option) {
      setInterval(option.value);
    }
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }

    if (
      trends.isFetching ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    void trends.refetch();
  };

  return (
    <section
      aria-labelledby="analytics-trends-heading"
      className="min-w-0 space-y-4"
    >
      {/* Section header */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="analytics-trends-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Activity and duration trends
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Explore changes in business activity
            and service performance over time.
          </p>
        </div>

        {/* Shared reporting interval */}

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="analytics-trends-interval"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            Group by
          </label>

          <div className="relative">
            <select
              id="analytics-trends-interval"
              value={interval}
              onChange={(event) =>
                handleIntervalChange(
                  event.target.value,
                )
              }
              className="min-h-10 appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-9 text-sm font-medium text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {ANALYTICS_CHART_INTERVAL_OPTIONS.map(
                (option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>

            <ChevronDown
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Initial loading */}

      {isInitialLoading && (
        trends.isPaused ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
          >
            Trends will load when your
            connection is restored.
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4">
            <AnalyticsSkeleton
              variant="chart"
            />

            <AnalyticsSkeleton
              variant="chart"
            />
          </div>
        )
      )}

      {/* Initial request failure */}

      {isInitialError && (
        <AnalyticsErrorState
          error={trends.error}
          isRetrying={trends.isFetching}
          remainingCooldownSeconds={
            remainingCooldownSeconds
          }
          onRetry={handleRetry}
        />
      )}

      {/* Charts */}

      {data && (
        <>
          {isStale && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
            >
              <AlertCircle
                size={17}
                className="shrink-0"
                aria-hidden="true"
              />

              <p>
                Trend data could not be
                refreshed. The last available
                report is being displayed.
              </p>
            </div>
          )}

          <div className="grid min-w-0 grid-cols-1 gap-4">
            <AnalyticsActivityTrendChart
              points={data.points}
              interval={data.interval}
              isFetching={trends.isFetching}
              isStale={isStale}
            />

            <AnalyticsDurationTrendChart
              points={data.points}
              interval={data.interval}
              isFetching={trends.isFetching}
              isStale={isStale}
            />
          </div>
        </>
      )}
    </section>
  );
}
