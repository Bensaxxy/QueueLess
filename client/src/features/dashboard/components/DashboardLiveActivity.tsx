import {
  Clock3,
  BellRing,
  UserRoundCheck,
  SkipForward,
  UsersRound,
} from "lucide-react";

import type {
  AnalyticsLiveActivity,
} from "../../analytics/types/analytics.types";

import {
  formatAnalyticsNumber,
} from "../../analytics/utils/analytics-format.utils";

import {
  DASHBOARD_CARD_CLASS,
} from "../constants/dashboard.constants";

interface DashboardLiveActivityProps {
  activity: AnalyticsLiveActivity;
  isStale?: boolean;
}

const ACTIVITY_ITEMS = [
  {
    key: "waiting",
    label: "Waiting",
    icon: Clock3,
    className:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
  {
    key: "called",
    label: "Called",
    icon: BellRing,
    className:
      "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    key: "inService",
    label: "In service",
    icon: UserRoundCheck,
    className:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    key: "skipped",
    label: "Skipped",
    icon: SkipForward,
    className:
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  },
] as const;

export default function DashboardLiveActivity({
  activity,
  isStale = false,
}: DashboardLiveActivityProps) {
  return (
    <section
      aria-labelledby="dashboard-live-heading"
      className={`${DASHBOARD_CARD_CLASS} space-y-5`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="dashboard-live-heading"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Live customer activity
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Current ticket activity across your business.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isStale
                ? "bg-amber-500"
                : "bg-emerald-500"
            }`}
          />

          {isStale
            ? "Last available snapshot"
            : "Current snapshot"}
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4 dark:bg-blue-500/10">
        <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
          <UsersRound
            size={24}
            aria-hidden="true"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
            Active tickets
          </p>

          <p className="mt-1 text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-300">
            {formatAnalyticsNumber(
              activity.active,
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTIVITY_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.key}
              className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-100 p-3 dark:border-slate-800"
            >
              <div
                className={`shrink-0 rounded-lg p-2.5 ${item.className}`}
              >
                <Icon
                  size={20}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>

                <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatAnalyticsNumber(
                    activity[item.key],
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-slate-400">
        Current activity is independent of the
        historical reporting period and updates
        periodically.
      </p>
    </section>
  );
}