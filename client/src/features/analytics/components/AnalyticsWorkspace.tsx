import { useEffect, useState } from "react";

import { AlertCircle, BarChart3 } from "lucide-react";

import { useAnalyticsFilters } from "../hooks/useAnalyticsFilters";

import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";

import { useAnalyticsRefresh } from "../hooks/useAnalyticsRefresh";

import {
  useAnalyticsResourceOptions,
  type AnalyticsResourceSource,
} from "../hooks/useAnalyticsResourceOptions";

import {
  formatAnalyticsNumber,
  formatAnalyticsDurationMetric,
  formatAnalyticsPercentage,
} from "../utils/analytics-format.utils";

import AnalyticsHeader from "./AnalyticsHeader";
import AnalyticsFilters from "./AnalyticsFilters";
import AnalyticsReportingPeriod from "./AnalyticsReportingPeriod";
import AnalyticsErrorState from "./AnalyticsErrorState";
import AnalyticsSkeleton from "./AnalyticsSkeleton";

interface AnalyticsWorkspaceBusiness {
  id: string;
  timezone?: string | null;
}

interface AnalyticsWorkspaceProps {
  business: AnalyticsWorkspaceBusiness;

  queues?: readonly AnalyticsResourceSource[];

  services?: readonly AnalyticsResourceSource[];

  isResourceLoading?: boolean;

  isResourceError?: boolean;

  isResourceComplete?: boolean;

  onRetryResources?: () => void;
}

export default function AnalyticsWorkspace({
  business,
  queues,
  services,
  isResourceLoading = false,
  isResourceError = false,
  isResourceComplete = false,
  onRetryResources,
}: AnalyticsWorkspaceProps) {
  const [refreshFeedback, setRefreshFeedback] = useState<string | null>(null);

  // ------------------------------------------------
  // Reporting state
  // ------------------------------------------------

  const filters = useAnalyticsFilters({
    businessTimezone: business.timezone,
  });

  // ------------------------------------------------
  // Resource filter options
  // ------------------------------------------------

  const resources = useAnalyticsResourceOptions({
    queues,
    services,

    selectedQueueId: filters.draftFilters.queueId,

    selectedServiceId: filters.draftFilters.serviceId,

    isLoading: isResourceLoading,

    isComplete: isResourceComplete && !isResourceError,
  });

  // ------------------------------------------------
  // Analytics overview query
  // ------------------------------------------------

  const overview = useAnalyticsOverview(business.id, filters.analyticsQuery);

  // ------------------------------------------------
  // Refresh management
  // ------------------------------------------------

  const refresh = useAnalyticsRefresh(business.id);

  // ------------------------------------------------
  // Clear temporary feedback
  // ------------------------------------------------

  useEffect(() => {
    if (!refreshFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setRefreshFeedback(null), 5000);

    return () => window.clearTimeout(timeout);
  }, [refreshFeedback]);

  // ------------------------------------------------
  // Manual refresh handler
  // ------------------------------------------------

  const handleRefresh = async () => {
    setRefreshFeedback(null);

    const result = await refresh.refreshAnalytics();

    switch (result) {
      case "refreshed":
        setRefreshFeedback("Analytics updated successfully.");
        break;

      case "offline":
        setRefreshFeedback("Reconnect to the internet to refresh analytics.");
        break;

      case "busy":
        setRefreshFeedback("Analytics are already being updated.");
        break;

      case "cooldown":
        setRefreshFeedback("Please wait before refreshing again.");
        break;

      case "failed":
        setRefreshFeedback("Some analytics could not be refreshed.");
        break;

      case "unavailable":
        setRefreshFeedback(
          "Analytics are not currently available for refresh.",
        );
        break;
    }
  };

  const data = overview.data;

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6">
      <AnalyticsHeader
        isRefreshing={refresh.isRefreshing}
        isFetching={overview.isFetching}
        canRefresh={refresh.canRefresh}
        remainingCooldownSeconds={refresh.remainingCooldownSeconds}
        onRefresh={() => {
          void handleRefresh();
        }}
      />

      <AnalyticsFilters
        filters={filters}
        resources={resources}
        businessTimezone={business.timezone}
        isResourceError={isResourceError}
        onRetryResources={onRetryResources}
      />

      {refreshFeedback && (
        <div
          role="status"
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          {refreshFeedback}
        </div>
      )}

      {!data &&
        overview.isPending &&
        (overview.fetchStatus === "paused" ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            Analytics will load when your internet connection is restored.
          </div>
        ) : (
          <AnalyticsSkeleton variant="overview" />
        ))}

      {!data && overview.isError && (
        <AnalyticsErrorState
          error={overview.error}
          isRetrying={overview.isFetching}
          remainingCooldownSeconds={refresh.remainingCooldownSeconds}
          onRetry={() => {
            void handleRefresh();
          }}
        />
      )}

      {data && (
        <>
          <AnalyticsReportingPeriod
            metadata={data.metadata}
            isFetching={overview.isFetching}
            isStale={overview.isError || overview.isPaused}
          />

          {overview.isError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
            >
              <AlertCircle size={18} className="shrink-0" aria-hidden="true" />

              <p>
                Analytics could not be updated. You are viewing the last
                available report for these filters.
              </p>
            </div>
          )}

          {overview.isPaused && (
            <div
              role="status"
              className="rounded-lg border border-slate-200 p-3 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400"
            >
              Updates are paused until your connection is restored.
            </div>
          )}

          {/* Temporary overview cards.
              Replaced in Phase 4.8.6B. */}

          <section
            aria-label="Analytics overview"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <OverviewMetric
              label="Total tickets"
              value={formatAnalyticsNumber(data.metrics.totalTickets)}
            />

            <OverviewMetric
              label="Completed tickets"
              value={formatAnalyticsNumber(data.metrics.completedTickets)}
            />

            <OverviewMetric
              label="Average waiting time"
              value={formatAnalyticsDurationMetric(
                data.metrics.averageWaitingTime,
              )}
            />

            <OverviewMetric
              label="Average service time"
              value={formatAnalyticsDurationMetric(
                data.metrics.averageServiceTime,
              )}
            />

            <OverviewMetric
              label="Completion rate"
              value={formatAnalyticsPercentage(data.metrics.completionRate)}
            />

            <OverviewMetric
              label="Cancelled tickets"
              value={formatAnalyticsNumber(data.metrics.cancelledTickets)}
            />
          </section>
        </>
      )}
    </main>
  );
}

// --------------------------------------------------
// Temporary overview metric
// --------------------------------------------------

interface OverviewMetricProps {
  label: string;
  value: string;
}

function OverviewMetric({ label, value }: OverviewMetricProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <BarChart3 size={18} aria-hidden="true" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        {value}
      </p>
    </article>
  );
}
