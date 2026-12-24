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
    color: "bg-gray-500",
  },
  {
    key: "archived",
    label: "Archived",
    color: "bg-gray-300 ",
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
            className="text-lg font-semibold text-gray-900 "
          >
            Queue overview
          </h2>

          <p className="mt-1 text-sm text-gray-500 ">
            Current status of your business queues.
          </p>
        </div>

        <div className="rounded-lg bg-primary-50 p-3 text-primary-600  ">
          <ListOrdered
            size={22}
            aria-hidden="true"
          />
        </div>
      </div>

      <div>
        <p className="text-sm text-gray-500 ">
          Total queues
        </p>

        <p className="mt-1 text-4xl font-bold tabular-nums text-gray-900 ">
          {formatAnalyticsNumber(
            queues.total,
          )}
        </p>
      </div>

      {hasQueues ? (
        <>
          <div
            aria-hidden="true"
            className="flex h-3 overflow-hidden rounded-full bg-gray-100 "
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

                  <span className="text-sm text-gray-600 ">
                    {status.label}
                  </span>
                </div>

                <span className="text-sm font-semibold tabular-nums text-gray-900 ">
                  {formatAnalyticsNumber(
                    queues[status.key],
                  )}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-lg bg-gray-50 p-4 text-center ">
          <p className="text-sm font-medium text-gray-700 ">
            No queues created yet
          </p>

          <p className="mt-1 text-xs text-gray-500 ">
            Create your first queue to start
            managing customer visits.
          </p>
        </div>
      )}

      <Link
        to={DASHBOARD_ROUTES.QUEUES}
        className="mt-auto flex min-h-11 items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-primary-600 transition hover:bg-primary-50   "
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