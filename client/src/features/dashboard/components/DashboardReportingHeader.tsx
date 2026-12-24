import {
  RefreshCw,
} from "lucide-react";

import AnalyticsRequestStatus from "../../analytics/components/AnalyticsRequestStatus";

import type {
  useDashboardReporting,
} from "../hooks/useDashboardReporting";

interface DashboardReportingHeaderProps {
  businessName: string;

  reporting: ReturnType<
    typeof useDashboardReporting
  >;

  onRefresh: () => void;
}

export default function DashboardReportingHeader({
  businessName,
  reporting,
  onRefresh,
}: DashboardReportingHeaderProps) {
  const {
    refresh,
    requestStatus,
  } = reporting;

  const isBusy =
    refresh.isRefreshing ||
    requestStatus.isFetching;

  const buttonLabel = isBusy
    ? "Updating..."
    : refresh.remainingCooldownSeconds > 0
      ? `Refresh (${refresh.remainingCooldownSeconds}s)`
      : "Refresh";

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        <h1 className="break-words text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          {businessName}
        </h1>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor your queues, customer activity
          and business performance.
        </p>

        <AnalyticsRequestStatus
          isOffline={
            requestStatus.isOffline
          }
          isFetching={
            requestStatus.isFetching
          }
          fetchingCount={
            requestStatus.fetchingCount
          }
          failedCount={
            requestStatus.failedCount
          }
          cachedReportCount={
            requestStatus.cachedReportCount
          }
          isRateLimited={
            requestStatus.isRateLimited
          }
          remainingCooldownSeconds={
            requestStatus.remainingCooldownSeconds
          }
        />
      </div>

      <button
        type="button"
        disabled={
          !refresh.canRefresh ||
          reporting.isAccessDenied
        }
        onClick={onRefresh}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <RefreshCw
          size={17}
          aria-hidden="true"
          className={
            isBusy
              ? "motion-safe:animate-spin"
              : ""
          }
        />

        {buttonLabel}
      </button>
    </header>
  );
}