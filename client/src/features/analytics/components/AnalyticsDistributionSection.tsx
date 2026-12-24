import {
  AlertCircle,
} from "lucide-react";

import { useAccessibleQueryData } from "../../../hooks/useAccessibleQueryData";

import type {
  AnalyticsQuery,
} from "../types/analytics.types";

import {
  useAnalyticsStatusDistribution,
} from "../hooks/useAnalyticsStatusDistribution";

import {
  useAnalyticsPeakHours,
} from "../hooks/useAnalyticsPeakHours";

import AnalyticsSkeleton from "./AnalyticsSkeleton";
import AnalyticsErrorState from "./AnalyticsErrorState";

import AnalyticsStatusDistributionChart from "./charts/AnalyticsStatusDistributionChart";
import AnalyticsPeakHoursChart from "./charts/AnalyticsPeakHoursChart";

interface AnalyticsDistributionSectionProps {
  businessId: string;

  query: AnalyticsQuery;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

interface AnalyticsStaleNoticeProps {
  message: string;
}

function AnalyticsStaleNotice({
  message,
}: AnalyticsStaleNoticeProps) {
  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700   "
    >
      <AlertCircle
        size={16}
        className="shrink-0"
        aria-hidden="true"
      />

      <p>{message}</p>
    </div>
  );
}

function AnalyticsOfflineNotice() {
  return (
    <div
      role="status"
      className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white p-5 text-center text-sm text-gray-500   "
    >
      Analytics will load when your internet
      connection is restored.
    </div>
  );
}

export default function AnalyticsDistributionSection({
  businessId,
  query,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsDistributionSectionProps) {
  const statusDistribution =
    useAnalyticsStatusDistribution(
      businessId,
      query,
    );

  const peakHours = useAnalyticsPeakHours(
    businessId,
    query,
  );

  const statusAccessibleData = useAccessibleQueryData(statusDistribution);

  const peakHoursAccessibleData = useAccessibleQueryData(peakHours);

  const statusData = statusAccessibleData.data;

  const peakHoursData = peakHoursAccessibleData.data;

  const isStatusStale =
    statusDistribution.isError ||
    statusDistribution.isPaused;

  const isPeakHoursStale =
    peakHours.isError ||
    peakHours.isPaused;

  const handleStatusRetry = () => {
    if (
      statusDistribution.isFetching ||
      statusDistribution.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void statusDistribution.refetch();
  };

  const handlePeakHoursRetry = () => {
    if (
      peakHours.isFetching ||
      peakHours.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void peakHours.refetch();
  };

  return (
    <section
      aria-labelledby="analytics-distribution-heading"
      className="min-w-0 space-y-4"
    >
      {/* Section heading */}

      <div>
        <h2
          id="analytics-distribution-heading"
          className="text-lg font-semibold text-gray-900 "
        >
          Ticket distribution and arrival patterns
        </h2>

        <p className="mt-1 text-sm text-gray-500 ">
          Explore ticket outcomes and identify
          periods of high customer demand.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2">

        {/* Status distribution */}

        <div className="min-w-0 space-y-3">
          {!statusData &&
            statusDistribution.isPending &&
            (
              statusDistribution.isPaused
                ? <AnalyticsOfflineNotice />
                : (
                  <AnalyticsSkeleton
                    variant="chart"
                  />
                )
            )}

          {!statusData &&
            statusDistribution.isError && (
              <AnalyticsErrorState
                error={
                  statusDistribution.error
                }
                isRetrying={
                  statusDistribution.isFetching
                }
                remainingCooldownSeconds={
                  remainingCooldownSeconds
                }
                onRetry={handleStatusRetry}
              />
            )}

          {statusData && (
            <>
              {isStatusStale && (
                <AnalyticsStaleNotice
                  message="Ticket distribution could not be refreshed. The last available report is being displayed."
                />
              )}

              <AnalyticsStatusDistributionChart
                data={statusData}
                isFetching={
                  statusDistribution.isFetching
                }
                isStale={isStatusStale}
              />
            </>
          )}
        </div>

        {/* Peak arrival hours */}

        <div className="min-w-0 space-y-3">
          {!peakHoursData &&
            peakHours.isPending &&
            (
              peakHours.isPaused
                ? <AnalyticsOfflineNotice />
                : (
                  <AnalyticsSkeleton
                    variant="chart"
                  />
                )
            )}

          {!peakHoursData &&
            peakHours.isError && (
              <AnalyticsErrorState
                error={peakHours.error}
                isRetrying={
                  peakHours.isFetching
                }
                remainingCooldownSeconds={
                  remainingCooldownSeconds
                }
                onRetry={handlePeakHoursRetry}
              />
            )}

          {peakHoursData && (
            <>
              {isPeakHoursStale && (
                <AnalyticsStaleNotice
                  message="Peak arrival hours could not be refreshed. The last available report is being displayed."
                />
              )}

              <AnalyticsPeakHoursChart
                data={peakHoursData}
                isFetching={
                  peakHours.isFetching
                }
                isStale={isPeakHoursStale}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
