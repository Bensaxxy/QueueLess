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
      "bg-amber-50 text-amber-600  ",
  },
  {
    key: "called",
    label: "Called",
    icon: BellRing,
    className:
      "bg-primary-50 text-primary-600  ",
  },
  {
    key: "inService",
    label: "In service",
    icon: UserRoundCheck,
    className:
      "bg-emerald-50 text-emerald-600  ",
  },
  {
    key: "skipped",
    label: "Skipped",
    icon: SkipForward,
    className:
      "bg-gray-100 text-gray-600  ",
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
            className="text-lg font-semibold text-gray-900 "
          >
            Live customer activity
          </h2>

          <p className="mt-1 text-sm text-gray-500 ">
            Current ticket activity across your business.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-gray-500 ">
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

      <div className="flex items-center gap-4 rounded-xl bg-primary-50 p-4 ">
        <div className="rounded-lg bg-primary-100 p-3 text-primary-600  ">
          <UsersRound
            size={24}
            aria-hidden="true"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-primary-700 ">
            Active tickets
          </p>

          <p className="mt-1 text-3xl font-bold tabular-nums text-primary-700 ">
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
              className="flex min-w-0 items-center gap-3 rounded-lg border border-gray-100 p-3 "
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
                <p className="text-xs text-gray-500 ">
                  {item.label}
                </p>

                <p className="mt-1 text-xl font-semibold tabular-nums text-gray-900 ">
                  {formatAnalyticsNumber(
                    activity[item.key],
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-relaxed text-gray-400">
        Current activity is independent of the
        historical reporting period and updates
        periodically.
      </p>
    </section>
  );
}