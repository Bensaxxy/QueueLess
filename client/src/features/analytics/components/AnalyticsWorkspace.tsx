import { useEffect, useRef, useState } from "react";

import { AlertCircle } from "lucide-react";

import { useAnalyticsFilters } from "../hooks/useAnalyticsFilters";

import { useResourceRouteFilters } from "../../../hooks/useResourceRouteFilters";

import { useAccessibleQueryData } from "../../../hooks/useAccessibleQueryData";

import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";

import { useAnalyticsRefresh } from "../hooks/useAnalyticsRefresh";

import { useAnalyticsRequestStatus } from "../hooks/useAnalyticsRequestStatus";

import { useAnalyticsRateLimitRecovery } from "../hooks/useAnalyticsRateLimitRecovery";

import { useBusinessResources } from "../../business/hooks/useBusinessResources";

import BusinessResourceStatus from "../../business/components/BusinessResourceStatus";

import { useAnalyticsResourceOptions } from "../hooks/useAnalyticsResourceOptions";

import {
  ANALYTICS_UI_CLASSES,
  ANALYTICS_UI_CONFIG,
} from "../constants/analytics-ui.constants";

import AnalyticsHeader from "./AnalyticsHeader";
import AnalyticsFilters from "./AnalyticsFilters";
import AnalyticsReportingPeriod from "./AnalyticsReportingPeriod";
import AnalyticsErrorState from "./AnalyticsErrorState";
import AnalyticsSkeleton from "./AnalyticsSkeleton";
import AnalyticsOverview from "./AnalyticsOverview";
import AnalyticsTrendsSection from "./AnalyticsTrendsSection";
import AnalyticsDistributionSection from "./AnalyticsDistributionSection";
import AnalyticsPerformanceSection from "./AnalyticsPerformanceSection";

import AnalyticsConnectionBanner from "./AnalyticsConnectionBanner";
import AnalyticsRequestStatus from "./AnalyticsRequestStatus";
import AnalyticsSectionNavigation from "./AnalyticsSectionNavigation";
import AnalyticsSection from "./AnalyticsSection";

interface AnalyticsWorkspaceProps {
  business: {
    id: string;

    timezone?: string | null;
  };

  initialQueueId?: string | null;

  initialServiceId?: string | null;
}

export default function AnalyticsWorkspace({
  business,
  initialQueueId,
  initialServiceId,
}: AnalyticsWorkspaceProps) {
  const [refreshFeedback, setRefreshFeedback] = useState<string | null>(null);

  const routeFilters = useResourceRouteFilters();

  const filters = useAnalyticsFilters({
    businessTimezone: business.timezone,
    initialQueueId,
    initialServiceId,
  });

  const urlQueueId = routeFilters.filters.queueId;

  const urlServiceId = routeFilters.filters.serviceId;

  const appliedQueueId = filters.appliedFilters.queueId;

  const appliedServiceId = filters.appliedFilters.serviceId;

  const applyResourceScope = filters.applyResourceScope;

  const updateRouteFilters = routeFilters.updateRouteFilters;

  const previousScope = useRef({
    urlQueueId,
    urlServiceId,
    appliedQueueId,
    appliedServiceId,
  });

  useEffect(() => {
    const previous = previousScope.current;

    const urlChanged =
      previous.urlQueueId !== urlQueueId ||
      previous.urlServiceId !== urlServiceId;

    const appliedChanged =
      previous.appliedQueueId !== appliedQueueId ||
      previous.appliedServiceId !== appliedServiceId;

    previousScope.current = {
      urlQueueId,
      urlServiceId,
      appliedQueueId,
      appliedServiceId,
    };

    const scopesMatch =
      urlQueueId === appliedQueueId &&
      urlServiceId === appliedServiceId;

    if (scopesMatch) {
      return;
    }

    if (urlChanged) {
      applyResourceScope(urlQueueId, urlServiceId);
      return;
    }

    if (appliedChanged) {
      updateRouteFilters({
        queueId: appliedQueueId,
        serviceId: appliedServiceId,
      });
    }
  }, [
    urlQueueId,
    urlServiceId,
    appliedQueueId,
    appliedServiceId,
    applyResourceScope,
    updateRouteFilters,
  ]);

  const businessResources = useBusinessResources(business.id);

  const resources = useAnalyticsResourceOptions({
    queues: businessResources.queues,

    services: businessResources.services,

    selectedQueueId: filters.draftFilters.queueId,

    selectedServiceId: filters.draftFilters.serviceId,

    isLoading: businessResources.isLoading,

    isComplete: businessResources.isComplete,
  });

  const overview = useAnalyticsOverview(business.id, filters.analyticsQuery);

  const accessibleOverview = useAccessibleQueryData(overview);

  const overviewData = accessibleOverview.data;

  const requestStatus = useAnalyticsRequestStatus(business.id);

  useAnalyticsRateLimitRecovery(business.id);

  const refresh = useAnalyticsRefresh(business.id);

  useEffect(() => {
    if (!refreshFeedback) {
      return;
    }

    const timeout = window.setTimeout(
      () => setRefreshFeedback(null),

      ANALYTICS_UI_CONFIG.REFRESH_FEEDBACK_DURATION_MS,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [refreshFeedback]);

  const handleRefresh = async () => {
    setRefreshFeedback(null);

    const result = await refresh.refreshAnalytics();

    const messages = {
      refreshed: "Analytics updated successfully.",

      offline: "Reconnect to the internet to refresh analytics.",

      busy: "Analytics are already being updated.",

      cooldown: "Please wait before refreshing again.",

      failed: "Some analytics reports could not be refreshed.",

      unavailable: "No analytics reports are currently available for refresh.",
    };

    setRefreshFeedback(messages[result]);
  };

  const handleOverviewRetry = () => {
    if (
      requestStatus.isOffline ||
      requestStatus.isRateLimited ||
      overview.isFetching
    ) {
      return;
    }

    void overview.refetch({
      cancelRefetch: false,
    });
  };

  const data = overviewData;

  const isReportStale =
    overview.isError ||
    overview.isPaused ||
    requestStatus.isOffline ||
    requestStatus.isRateLimited;

  const isInitialLoading =
    !data &&
    overview.isPending &&
    !requestStatus.isOffline &&
    !requestStatus.isRateLimited &&
    !overview.isPaused;

  const isInitialError =
    !data &&
    overview.isError &&
    !requestStatus.isOffline &&
    !requestStatus.isRateLimited;

  const isWaiting =
    !data &&
    (requestStatus.isOffline ||
      requestStatus.isRateLimited ||
      overview.isPaused);

  return (
    <div className={ANALYTICS_UI_CLASSES.workspace}>
      {/* Page header */}

      <div className="space-y-2">
        <AnalyticsHeader
          isRefreshing={refresh.isRefreshing}
          isFetching={requestStatus.isFetching}
          canRefresh={refresh.canRefresh}
          remainingCooldownSeconds={refresh.remainingCooldownSeconds}
          onRefresh={() => {
            void handleRefresh();
          }}
        />

        <AnalyticsRequestStatus
          isOffline={requestStatus.isOffline}
          isFetching={requestStatus.isFetching}
          fetchingCount={requestStatus.fetchingCount}
          failedCount={requestStatus.failedCount}
          cachedReportCount={requestStatus.cachedReportCount}
          isRateLimited={requestStatus.isRateLimited}
          remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
        />
      </div>

      {/* Shared connectivity feedback */}

      <AnalyticsConnectionBanner
        isOffline={requestStatus.isOffline}
        isRateLimited={requestStatus.isRateLimited}
        remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
        hasCachedReports={requestStatus.cachedReportCount > 0}
      />

      {/* Reporting filters */}

      <BusinessResourceStatus resources={businessResources} />

      <AnalyticsFilters
        filters={filters}
        resources={resources}
        businessTimezone={business.timezone}
      />

      {/* Quick section navigation */}

      <AnalyticsSectionNavigation />

      {/* Manual refresh feedback */}

      {refreshFeedback && (
        <div
          role="status"
          className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600   "
        >
          {refreshFeedback}
        </div>
      )}

      {/* Overview section */}

      <AnalyticsSection id="analytics-overview" label="Performance overview">
        {isInitialLoading && <AnalyticsSkeleton variant="overview" />}

        {isWaiting && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500   ">
            The overview report is waiting for updates to become available.
          </div>
        )}

        {isInitialError && (
          <AnalyticsErrorState
            error={overview.error}
            isRetrying={overview.isFetching}
            remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
            onRetry={handleOverviewRetry}
          />
        )}

        {data && (
          <>
            <AnalyticsReportingPeriod
              metadata={data.metadata}
              isFetching={overview.isFetching}
              isStale={isReportStale}
            />

            {overview.isError &&
              !requestStatus.isOffline &&
              !requestStatus.isRateLimited && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700   "
                >
                  <AlertCircle
                    size={18}
                    aria-hidden="true"
                    className="shrink-0"
                  />

                  <div className="min-w-0">
                    <p>
                      The overview could not be refreshed. The last available
                      report is being displayed.
                    </p>

                    <button
                      type="button"
                      disabled={overview.isFetching}
                      onClick={handleOverviewRetry}
                      className="mt-2 font-semibold underline underline-offset-2 disabled:opacity-50"
                    >
                      Retry overview
                    </button>
                  </div>
                </div>
              )}

            <AnalyticsOverview data={data} isStale={isReportStale} />
          </>
        )}
      </AnalyticsSection>

      {/* Trends section */}

      <AnalyticsSection
        id="analytics-trends"
        label="Activity and duration trends"
      >
        <AnalyticsTrendsSection
          businessId={business.id}
          query={filters.trendsQuery}
          remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
        />
      </AnalyticsSection>

      {/* Distribution section */}

      <AnalyticsSection
        id="analytics-distribution"
        label="Ticket distribution and peak hours"
      >
        <AnalyticsDistributionSection
          businessId={business.id}
          query={filters.analyticsQuery}
          remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
        />
      </AnalyticsSection>

      {/* Performance section */}

      <AnalyticsSection
        id="analytics-performance"
        label="Queue and service performance"
      >
        <AnalyticsPerformanceSection
          key={business.id}
          businessId={business.id}
          filters={filters}
          remainingCooldownSeconds={requestStatus.remainingCooldownSeconds}
        />
      </AnalyticsSection>
    </div>
  );
}
