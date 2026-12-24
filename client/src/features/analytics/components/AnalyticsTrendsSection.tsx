import { AlertCircle } from "lucide-react";

import type { AnalyticsTrendsQuery } from "../types/analytics.types";

import { useAccessibleQueryData } from "../../../hooks/useAccessibleQueryData";

import {
  useAnalyticsTrends,
} from "../hooks/useAnalyticsTrends";

import AnalyticsSkeleton from "./AnalyticsSkeleton";
import AnalyticsErrorState from "./AnalyticsErrorState";

import AnalyticsActivityTrendChart from "./charts/AnalyticsActivityTrendChart";
import AnalyticsDurationTrendChart from "./charts/AnalyticsDurationTrendChart";

interface AnalyticsTrendsSectionProps {
  businessId: string;

  query: AnalyticsTrendsQuery;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

export default function AnalyticsTrendsSection({
  businessId,
  query,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsTrendsSectionProps) {
  const trendsQuery = useAnalyticsTrends(
    businessId,
    query,
  );

  const {
    data,
    isAccessUnavailable,
  } = useAccessibleQueryData(trendsQuery);

  const isStale =
    trendsQuery.isError ||
    trendsQuery.isPaused;

  const isInitialLoading =
    !data && trendsQuery.isPending;

  const isInitialError =
    !data && trendsQuery.isError;

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }

    if (
      trendsQuery.isFetching ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    void trendsQuery.refetch();
  };

  if (isAccessUnavailable) {
    return (
      <AnalyticsErrorState
        error={trendsQuery.error}
        isRetrying={trendsQuery.isFetching}
        remainingCooldownSeconds={remainingCooldownSeconds}
        onRetry={handleRetry}
      />
    );
  }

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
            className="text-lg font-semibold text-gray-900 "
          >
            Activity and duration trends
          </h2>

          <p className="mt-1 text-sm text-gray-500 ">
            Explore changes in business activity
            and service performance over time.
          </p>
        </div>

      </div>

      {/* Initial loading */}

      {isInitialLoading && (
        trendsQuery.isPaused ? (
          <div
            role="status"
            className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-500   "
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
          error={trendsQuery.error}
          isRetrying={trendsQuery.isFetching}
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
              className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700   "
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
              isFetching={trendsQuery.isFetching}
              isStale={isStale}
            />

            <AnalyticsDurationTrendChart
              points={data.points}
              interval={data.interval}
              isFetching={trendsQuery.isFetching}
              isStale={isStale}
            />
          </div>
        </>
      )}
    </section>
  );
}
