import {
  Activity,
  Clock3,
  Megaphone,
  UserRoundCheck,
  SkipForward,
  type LucideIcon,
} from "lucide-react";

import type { AnalyticsLiveActivity as LiveActivity } from "../types/analytics.types";

import { formatAnalyticsNumber } from "../utils/analytics-format.utils";

interface AnalyticsLiveActivityProps {
  activity: LiveActivity;

  isStale?: boolean;
}

interface ActivityItemProps {
  label: string;

  value: number;

  icon: LucideIcon;

  iconClassName: string;

  description: string;
}

function ActivityItem({
  label,
  value,
  icon: Icon,
  iconClassName,
  description,
}: ActivityItemProps) {
  return (
    <article
      title={description}
      className="min-w-0 rounded-lg border border-gray-200 p-4 "
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-gray-500 ">
          {label}
        </h3>

        <Icon size={17} aria-hidden="true" className={iconClassName} />
      </div>

      <p className="mt-3 break-words text-2xl font-bold tabular-nums text-gray-900 ">
        {formatAnalyticsNumber(value)}
      </p>

      <p className="sr-only">{description}</p>
    </article>
  );
}

export default function AnalyticsLiveActivity({
  activity,
  isStale = false,
}: AnalyticsLiveActivityProps) {
  return (
    <section
      aria-labelledby="analytics-live-activity-heading"
      className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5  "
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="analytics-live-activity-heading"
            className="text-lg font-semibold text-gray-900 "
          >
            Live activity
          </h2>

          <p className="mt-1 text-sm text-gray-500 ">
            Current ticket activity.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${
            isStale
              ? "bg-amber-50 text-amber-700  "
              : "bg-gray-100 text-gray-600  "
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isStale ? "bg-amber-500" : "bg-gray-400"
            }`}
          />

          {isStale ? "Last available data" : "Latest snapshot"}
        </span>
      </div>

      {/* Active ticket count */}

      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-primary-50 p-5 ">
        <div>
          <p className="text-sm font-medium text-primary-700 ">
            Active tickets
          </p>

          <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums text-primary-700 ">
            {formatAnalyticsNumber(activity.active)}
          </p>

          <p className="mt-2 text-xs text-primary-600 ">
            Waiting, called and in service
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600  ">
          <Activity size={25} aria-hidden="true" />
        </div>
      </div>

      {/* Individual activity states */}

      <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ActivityItem
          label="Waiting"
          value={activity.waiting}
          icon={Clock3}
          iconClassName="text-amber-500"
          description="Tickets currently waiting to be called."
        />

        <ActivityItem
          label="Called"
          value={activity.called}
          icon={Megaphone}
          iconClassName="text-primary-500"
          description="Tickets called but not yet receiving service."
        />

        <ActivityItem
          label="In service"
          value={activity.inService}
          icon={UserRoundCheck}
          iconClassName="text-emerald-500"
          description="Tickets currently receiving service."
        />

        <ActivityItem
          label="Skipped"
          value={activity.skipped}
          icon={SkipForward}
          iconClassName="text-gray-500"
          description="Tickets currently skipped and potentially eligible for requeue."
        />
      </div>

      <p className="mt-auto pt-4 text-xs leading-relaxed text-gray-500 ">
        Activity reflects the latest available snapshot and is independent of
        the selected reporting dates. Queue and service filters still apply.
      </p>
    </section>
  );
}
