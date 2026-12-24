import { useEffect, useState } from "react";

import { AlertCircle } from "lucide-react";

import { useAnalyticsFilters } from "../hooks/useAnalyticsFilters";

import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";

import { useAnalyticsRefresh } from "../hooks/useAnalyticsRefresh";

import {
  useAnalyticsResourceOptions,
  type AnalyticsResourceSource,
} from "../hooks/useAnalyticsResourceOptions";

import AnalyticsHeader from "./AnalyticsHeader";
import AnalyticsFilters from "./AnalyticsFilters";
import AnalyticsReportingPeriod from "./AnalyticsReportingPeriod";
import AnalyticsErrorState from "./AnalyticsErrorState";
import AnalyticsSkeleton from "./AnalyticsSkeleton";
import AnalyticsOverview from "./AnalyticsOverview";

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
  // Resource options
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
  // Clear temporary refresh feedback
  // ------------------------------------------------

  useEffect(() => {
    if (!refreshFeedback) {
      return;
    }

    const timeout = window.setTimeout(() => setRefreshFeedback(null), 5000);

    return () => window.clearTimeout(timeout);
  }, [refreshFeedback]);

  // ------------------------------------------------
  // Manual refresh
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

  // ------------------------------------------------
  // Derived reporting state
  // ------------------------------------------------

  const data = overview.data;

  const isReportStale = overview.isError || overview.isPaused;

  const isInitialLoading = !data && overview.isPending;

  const isInitialError = !data && overview.isError;

  const isWaitingForConnection = overview.fetchStatus === "paused";

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6">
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

      {/* Refresh feedback */}

      {refreshFeedback && (
        <div
          role="status"
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          {refreshFeedback}
        </div>
      )}

      {/* Initial loading */}

      {isInitialLoading &&
        (isWaitingForConnection ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            Analytics will load when your internet connection is restored.
          </div>
        ) : (
          <AnalyticsSkeleton variant="overview" />
        ))}

      {/* Initial request failure */}

      {isInitialError && (
        <AnalyticsErrorState
          error={overview.error}
          isRetrying={overview.isFetching}
          remainingCooldownSeconds={refresh.remainingCooldownSeconds}
          onRetry={() => {
            void handleRefresh();
          }}
        />
      )}

      {/* Analytics content */}

      {data && (
        <>
          <AnalyticsReportingPeriod
            metadata={data.metadata}
            isFetching={overview.isFetching}
            isStale={isReportStale}
          />

          {/* Background refresh failure */}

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

          {/* Offline or paused requests */}

          {overview.isPaused && (
            <div
              role="status"
              className="rounded-lg border border-slate-200 p-3 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400"
            >
              Updates are paused until your connection is restored.
            </div>
          )}

          {/* Complete analytics overview */}

          <AnalyticsOverview data={data} isStale={isReportStale} />

          {/* Activity trends will be added
              in Phase 4.8.7A. */}

          {/* Status distribution and peak
              hours will be added in
              Phase 4.8.7B. */}

          {/* Resource comparisons will be
              added in Phase 4.8.7C. */}
        </>
      )}
    </main>
  );
}
