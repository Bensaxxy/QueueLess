import { AlertCircle, RefreshCw } from "lucide-react";

import type { AnalyticsPerformanceResponse } from "../../types/analytics.types";

import type { AnalyticsPerformanceResourceType } from "../../types/analytics-performance.types";

import type { AnalyticsPerformanceController } from "../../hooks/useAnalyticsPerformance";

import { getPerformanceResourceLabel } from "../../utils/analytics-performance.utils";

import AnalyticsPerformanceControls from "./AnalyticsPerformanceControls";
import AnalyticsPerformanceChart from "./AnalyticsPerformanceChart";
import AnalyticsPerformanceTable from "./AnalyticsPerformanceTable";

import AnalyticsErrorState from "../AnalyticsErrorState";
import AnalyticsSkeleton from "../AnalyticsSkeleton";

interface AnalyticsPerformanceCardProps {
  resourceType: AnalyticsPerformanceResourceType;

  controller: AnalyticsPerformanceController;

  data?: AnalyticsPerformanceResponse;

  error?: unknown;

  isPending: boolean;

  isFetching: boolean;

  isError: boolean;

  isPaused: boolean;

  remainingCooldownSeconds?: number;

  onRetry: () => void;
}

export default function AnalyticsPerformanceCard({
  resourceType,
  controller,
  data,
  error,
  isPending,
  isFetching,
  isError,
  isPaused,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsPerformanceCardProps) {
  const isQueue = resourceType === "queue";

  const title = isQueue ? "Queue performance" : "Service performance";

  const description = isQueue
    ? "Compare operational performance across your queues."
    : "Understand how individual services perform across your business.";

  const resourceLabel = getPerformanceResourceLabel(resourceType, true);

  const isStale = Boolean(data) && (isError || isPaused);

  return (
    <article className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      {/* Card heading */}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>

        {isFetching && (
          <span
            role="status"
            aria-label="Updating performance report"
            className="shrink-0 text-slate-400"
          >
            <RefreshCw
              size={16}
              className="motion-safe:animate-spin"
              aria-hidden="true"
            />
          </span>
        )}
      </div>

      {/* Local reporting controls */}

      <AnalyticsPerformanceControls controller={controller} />

      <div className="border-t border-slate-100 dark:border-slate-800" />

      {/* Initial loading */}

      {!data && isPending && !isPaused && <AnalyticsSkeleton variant="chart" />}

      {/* Offline state */}

      {!data && isPaused && (
        <div
          role="status"
          className="flex min-h-56 items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-400"
        >
          Performance reports will load when your internet connection is
          restored.
        </div>
      )}

      {/* Initial error */}

      {!data && isError && !isPaused && (
        <AnalyticsErrorState
          error={error}
          isRetrying={isFetching}
          remainingCooldownSeconds={remainingCooldownSeconds}
          onRetry={onRetry}
        />
      )}

      {/* Cached data notice */}

      {isStale && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
        >
          <AlertCircle size={16} className="shrink-0" aria-hidden="true" />

          <div className="min-w-0 flex-1">
            <p>
              {isPaused
                ? "Updates are paused until your connection is restored."
                : "This report could not be refreshed. The last available report is being displayed."}
            </p>

            {isError && !isPaused && (
              <button
                type="button"
                disabled={isFetching || remainingCooldownSeconds > 0}
                onClick={onRetry}
                className="mt-2 font-semibold underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {remainingCooldownSeconds > 0
                  ? `Retry in ${remainingCooldownSeconds}s`
                  : "Retry"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Performance report */}

      {data && (
        <>
          {controller.controls.view === "chart" ? (
            <AnalyticsPerformanceChart
              data={data}
              resourceType={resourceType}
            />
          ) : (
            <AnalyticsPerformanceTable
              data={data}
              resourceType={resourceType}
              onSort={controller.sortByColumn}
            />
          )}

          {/* Result summary */}

          <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {data.items.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {data.totalItems}
                </span>{" "}
                {resourceLabel}
              </p>

              <span className="text-xs text-slate-400">
                {data.sortOrder === "asc" ? "Lowest first" : "Highest first"}
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              {isQueue
                ? "Archived queues are included when eligible for the selected filters."
                : "Inactive services are included when eligible for the selected filters."}
            </p>
          </div>
        </>
      )}
    </article>
  );
}
