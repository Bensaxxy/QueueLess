import {
  ListOrdered,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import type {
  AnalyticsQueueSummary,
} from "../../analytics/types/analytics.types";

import {
  formatAnalyticsNumber,
} from "../../analytics/utils/analytics-format.utils";

import {
  DASHBOARD_CARD_CLASS,
  DASHBOARD_ROUTES,
} from "../constants/dashboard.constants";

interface DashboardQueueOverviewProps {
  queues: AnalyticsQueueSummary;
}

const QUEUE_STATUSES = [
  {
    key: "open",
    label: "Open",
    color: "bg-emerald-500",
  },
  {
    key: "paused",
    label: "Paused",
    color: "bg-amber-500",
  },
  {
    key: "closed",
    label: "Closed",
    color: "bg-slate-500",
  },
  {
    key: "archived",
    label: "Archived",
    color: "bg-slate-300 dark:bg-slate-700",
  },
] as const;

export default function DashboardQueueOverview({
  queues,
}: DashboardQueueOverviewProps) {
  const hasQueues = queues.total > 0;

  return (
    <section
      aria-labelledby="dashboard-queues-heading"
      className={`${DASHBOARD_CARD_CLASS} flex flex-col gap-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="dashboard-queues-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Queue overview
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Current status of your business queues.
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <ListOrdered
            size={22}
            aria-hidden="true"
          />
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Total queues
        </p>

        <p className="mt-1 text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
          {formatAnalyticsNumber(
            queues.total,
          )}
        </p>
      </div>

      {hasQueues ? (
        <>
          <div
            aria-hidden="true"
            className="flex h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          >
            {QUEUE_STATUSES.map((status) => {
              const percentage =
                (
                  queues[status.key] /
                  queues.total
                ) * 100;

              return (
                <div
                  key={status.key}
                  className={status.color}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              );
            })}
          </div>

          <div className="space-y-4">
            {QUEUE_STATUSES.map((status) => (
              <div
                key={status.key}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${status.color}`}
                  />

                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {status.label}
                  </span>
                </div>

                <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatAnalyticsNumber(
                    queues[status.key],
                  )}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-800/50">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No queues created yet
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Create your first queue to start
            managing customer visits.
          </p>
        </div>
      )}

      <Link
        to={DASHBOARD_ROUTES.QUEUES}
        className="mt-auto flex min-h-11 items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-blue-500/10"
      >
        {hasQueues
          ? "Manage queues"
          : "Get started with queues"}

        <ChevronRight
          size={18}
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}