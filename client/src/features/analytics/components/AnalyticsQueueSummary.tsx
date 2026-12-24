import {
  ListOrdered,
  CirclePlay,
  CirclePause,
  CircleStop,
  Archive,
  type LucideIcon,
} from "lucide-react";

import type { AnalyticsQueueSummary as QueueSummary } from "../types/analytics.types";

import { formatAnalyticsNumber } from "../utils/analytics-format.utils";

interface AnalyticsQueueSummaryProps {
  queues: QueueSummary;
}

interface QueueStatusItem {
  label: string;

  count: number;

  icon: LucideIcon;

  barClassName: string;

  iconClassName: string;
}

const formatShare = (count: number, total: number): string => {
  if (total === 0) {
    return "Ã¢â‚¬â€";
  }

  return new Intl.NumberFormat("en", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(count / total);
};

export default function AnalyticsQueueSummary({
  queues,
}: AnalyticsQueueSummaryProps) {
  const items: QueueStatusItem[] = [
    {
      label: "Open",
      count: queues.open,
      icon: CirclePlay,
      barClassName: "bg-emerald-500",
      iconClassName: "text-emerald-500",
    },
    {
      label: "Paused",
      count: queues.paused,
      icon: CirclePause,
      barClassName: "bg-amber-500",
      iconClassName: "text-amber-500",
    },
    {
      label: "Closed",
      count: queues.closed,
      icon: CircleStop,
      barClassName: "bg-gray-500",
      iconClassName: "text-gray-500",
    },
    {
      label: "Archived",
      count: queues.archived,
      icon: Archive,
      barClassName: "bg-gray-300 ",
      iconClassName: "text-gray-400",
    },
  ];

  const operationalQueues = queues.open + queues.paused + queues.closed;

  const hasQueues = queues.total > 0;

  const distributionLabel = items
    .map((item) => `${item.label}: ${item.count}`)
    .join(", ");

  return (
    <section
      aria-labelledby="analytics-queue-summary-heading"
      className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5  "
    >
      <div>
        <h2
          id="analytics-queue-summary-heading"
          className="text-lg font-semibold text-gray-900 "
        >
          Queue summary
        </h2>

        <p className="mt-1 text-sm text-gray-500 ">
          Current distribution of your queues.
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500 ">
            Total queues
          </p>

          <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums text-gray-900 ">
            {formatAnalyticsNumber(queues.total)}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600  ">
          <ListOrdered size={24} aria-hidden="true" />
        </div>
      </div>

      {/* Queue distribution */}

      <div className="mt-5">
        <div
          role="img"
          aria-label={
            hasQueues
              ? `Queue distribution. ${distributionLabel}`
              : "No queues available"
          }
          className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100 "
        >
          {hasQueues &&
            items
              .filter((item) => item.count > 0)
              .map((item) => (
                <div
                  key={item.label}
                  title={`${item.label}: ${item.count}`}
                  className={`h-full ${item.barClassName}`}
                  style={{
                    width: `${(item.count / queues.total) * 100}%`,
                  }}
                />
              ))}
        </div>
      </div>

      {!hasQueues && (
        <p className="mt-3 text-sm text-gray-500 ">
          No queues match the selected resource filters.
        </p>
      )}

      {/* Queue status details */}

      <div className="mt-5 divide-y divide-gray-100 ">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon
                  size={17}
                  aria-hidden="true"
                  className={item.iconClassName}
                />

                <span className="text-sm font-medium text-gray-600 ">
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold tabular-nums text-gray-900 ">
                  {formatAnalyticsNumber(item.count)}
                </span>

                <span className="w-14 text-right text-xs tabular-nums text-gray-500 ">
                  {formatShare(item.count, queues.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-auto border-t border-gray-100 pt-4 ">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-gray-500 ">
            Non-archived queues
          </span>

          <span className="text-sm font-semibold tabular-nums text-gray-900 ">
            {formatAnalyticsNumber(operationalQueues)}
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-gray-500 ">
          Queue statuses reflect their current state, not their historical state
          during the reporting period.
        </p>
      </div>
    </section>
  );
}
