import {
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  Clock3,
} from "lucide-react";

import AnalyticsConnectionBanner from "../../analytics/components/AnalyticsConnectionBanner";

import AnalyticsReportingPeriod from "../../analytics/components/AnalyticsReportingPeriod";

import AnalyticsErrorState from "../../analytics/components/AnalyticsErrorState";

import {
  useDashboardReporting,
} from "../hooks/useDashboardReporting";

import {
  DASHBOARD_CONFIG,
  DASHBOARD_CARD_CLASS,
} from "../constants/dashboard.constants";

import DashboardReportingHeader from "./DashboardReportingHeader";
import DashboardPerformance from "./DashboardPerformance";
import DashboardLiveActivity from "./DashboardLiveActivity";
import DashboardQueueOverview from "./DashboardQueueOverview";
import DashboardQuickActions from "./DashboardQuickActions";
import DashboardReportingSkeleton from "./DashboardReportingSkeleton";

interface DashboardReportingWorkspaceProps {
  business: {
    id: string;
    name: string;
    timezone?: string | null;
  };
}

export default function DashboardReportingWorkspace({
  business,
}: DashboardReportingWorkspaceProps) {
  const reporting = useDashboardReporting({
    businessId: business.id,
    businessTimezone: business.timezone,
  });

  const {
    data,
    refresh,
    requestStatus,
  } = reporting;

  const [refreshFeedback, setRefreshFeedback] =
    useState<string | null>(null);

  useEffect(() => {
    if (!refreshFeedback) {
      return;
    }

    const timeout = window.setTimeout(
      () => setRefreshFeedback(null),

      DASHBOARD_CONFIG
        .REFRESH_FEEDBACK_DURATION_MS,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [refreshFeedback]);

  const handleRefresh = async () => {
    setRefreshFeedback(null);

    const result =
      await refresh.refreshAnalytics();

    const messages = {
      refreshed:
        "Dashboard updated successfully.",

      unavailable:
        "Dashboard reporting is currently unavailable.",

      offline:
        "Reconnect to the internet to refresh your dashboard.",

      busy:
        "Your dashboard is already being updated.",

      cooldown:
        "Please wait before refreshing again.",

      failed:
        "The dashboard could not be refreshed.",
    };

    setRefreshFeedback(
      messages[result],
    );
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6 lg:space-y-8">
      <DashboardReportingHeader
        businessName={business.name}
        reporting={reporting}
        onRefresh={() => {
          void handleRefresh();
        }}
      />

      <AnalyticsConnectionBanner
        isOffline={
          requestStatus.isOffline
        }
        isRateLimited={
          requestStatus.isRateLimited
        }
        remainingCooldownSeconds={
          requestStatus.remainingCooldownSeconds
        }
        hasCachedReports={
          Boolean(data)
        }
      />

      {refreshFeedback && (
        <div
          role="status"
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          {refreshFeedback}
        </div>
      )}

      {reporting.isInitialLoading && (
        <DashboardReportingSkeleton />
      )}

      {reporting.isWaiting && (
        <div
          role="status"
          className={`${DASHBOARD_CARD_CLASS} flex flex-col items-center gap-3 py-10 text-center`}
        >
          <Clock3
            size={28}
            aria-hidden="true"
            className="text-slate-400"
          />

          <h2 className="font-semibold text-slate-900 dark:text-white">
            Waiting for dashboard updates
          </h2>

          <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Your business reports will be
            available when requests can resume.
          </p>
        </div>
      )}

      {reporting.isInitialError && (
        <AnalyticsErrorState
          error={reporting.error}
          isRetrying={
            reporting.isFetching
          }
          remainingCooldownSeconds={
            requestStatus.remainingCooldownSeconds
          }
          onRetry={
            reporting.isAccessDenied
              ? undefined
              : reporting.retryReport
          }
        />
      )}

      {data && (
        <>
          <AnalyticsReportingPeriod
            metadata={data.metadata}
            isFetching={
              reporting.isFetching
            }
            isStale={
              reporting.isStale
            }
          />

          {reporting.isStale &&
            !requestStatus.isOffline &&
            !requestStatus.isRateLimited && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
              >
                <AlertCircle
                  size={18}
                  aria-hidden="true"
                  className="shrink-0"
                />

                <div>
                  <p>
                    The latest dashboard update
                    could not be completed.
                    Previously loaded data is
                    being displayed.
                  </p>

                  <button
                    type="button"
                    disabled={
                      reporting.isFetching
                    }
                    onClick={
                      reporting.retryReport
                    }
                    className="mt-2 font-semibold underline underline-offset-2 disabled:opacity-50"
                  >
                    Retry update
                  </button>
                </div>
              </div>
            )}

          <DashboardPerformance
            data={data}
          />

          <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
            <DashboardLiveActivity
              activity={data.liveActivity}
              isStale={reporting.isStale}
            />

            <DashboardQueueOverview
              queues={data.queues}
            />
          </div>
        </>
      )}

      {!reporting.isAccessDenied && (
        <DashboardQuickActions />
      )}
    </div>
  );
}