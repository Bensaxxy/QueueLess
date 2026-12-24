import {
  Gauge,
  UsersRound,
  UserCheck,
  Infinity as InfinityIcon,
  AlertTriangle,
  CircleCheck,
} from "lucide-react";

import type {
  ExecutionQueue,
  QueueTicketStatistics,
} from "../types/queue-execution.types";

import { getCapacityPercentage } from "../utils/queue-execution.utils";

interface QueueExecutionCapacityProps {
  queue: ExecutionQueue;
  statistics: QueueTicketStatistics;
  hasConsistentState: boolean;
}

const NEAR_CAPACITY_THRESHOLD = 80;

interface CapacityMetricProps {
  label: string;
  value: number | string;
  color?: string;
}

function CapacityMetric({
  label,
  value,
  color = "text-gray-900",
}: CapacityMetricProps) {
  return (
    <div className="min-w-0">
      <p className="text-xs leading-5 text-gray-500 sm:text-sm">{label}</p>

      <p
        className={`mt-2 break-words text-xl font-bold tabular-nums sm:text-2xl ${color}`}
      >
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
    </div>
  );
}

interface CapacityLegendProps {
  label: string;
  color: string;
}

function CapacityLegend({ label, color }: CapacityLegendProps) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`size-2.5 shrink-0 rounded-sm ${color}`}
        aria-hidden="true"
      />

      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

export default function QueueExecutionCapacity({
  queue,
  statistics,
  hasConsistentState,
}: QueueExecutionCapacityProps) {
  const { activeTicketCount, maxCapacity, availableCapacity, isFull } = queue;

  const waitingCount = statistics.waiting;

  const servingCount = statistics.called + statistics.inService;

  const isUnlimited = maxCapacity === null;

  const capacityPercentage = getCapacityPercentage(
    activeTicketCount,
    maxCapacity,
  );

  const isNearCapacity =
    capacityPercentage !== null &&
    capacityPercentage >= NEAR_CAPACITY_THRESHOLD &&
    !isFull;

  const hasValidDistribution =
    hasConsistentState &&
    waitingCount + servingCount === activeTicketCount &&
    statistics.active === activeTicketCount &&
    activeTicketCount >= 0 &&
    waitingCount >= 0 &&
    servingCount >= 0 &&
    (maxCapacity === null ||
      (maxCapacity > 0 && activeTicketCount <= maxCapacity));

  const waitingPercentage =
    hasValidDistribution && maxCapacity !== null && maxCapacity > 0
      ? (waitingCount / maxCapacity) * 100
      : 0;

  const servingPercentage =
    hasValidDistribution && maxCapacity !== null && maxCapacity > 0
      ? (servingCount / maxCapacity) * 100
      : 0;

  let statusLabel = "Available";

  let statusStyle = "bg-emerald-50 text-emerald-700";

  if (!hasValidDistribution) {
    statusLabel = "Unavailable";

    statusStyle = "bg-red-50 text-red-700";
  } else if (isUnlimited) {
    statusLabel = "Unlimited";

    statusStyle = "bg-blue-50 text-blue-700";
  } else if (isFull) {
    statusLabel = "Queue full";

    statusStyle = "bg-red-50 text-red-700";
  } else if (isNearCapacity) {
    statusLabel = "Almost full";

    statusStyle = "bg-amber-50 text-amber-700";
  }

  return (
    <section
      aria-labelledby="queue-capacity-heading"
      className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Gauge className="size-5" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h2
              id="queue-capacity-heading"
              className="font-semibold text-gray-900"
            >
              Queue capacity
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Monitor current queue occupancy.
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusStyle}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Inconsistent capacity state */}

      {!hasValidDistribution ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Capacity information unavailable
            </p>

            <p className="mt-1 text-sm leading-6">
              The active customer count could not be reconciled with the current
              queue statistics. Refresh the queue before continuing.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Unlimited capacity */}

          {isUnlimited ? (
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/50 p-5">
              <div className="flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <InfinityIcon className="size-6" />
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900">
                    Unlimited capacity
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    This queue has no configured maximum customer limit.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <UsersRound className="size-5 shrink-0 text-blue-600" />

                  <div>
                    <p className="text-xs text-gray-500">Waiting</p>

                    <p className="mt-1 text-xl font-bold text-gray-900 tabular-nums">
                      {waitingCount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UserCheck className="size-5 shrink-0 text-emerald-600" />

                  <div>
                    <p className="text-xs text-gray-500">Serving</p>

                    <p className="mt-1 text-xl font-bold text-gray-900 tabular-nums">
                      {servingCount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Limited capacity */

            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tracking-tight text-gray-900 tabular-nums">
                    {activeTicketCount.toLocaleString()}
                  </span>

                  <span className="text-sm text-gray-500">
                    / {maxCapacity.toLocaleString()} customers
                  </span>
                </div>

                <span
                  className={`text-sm font-semibold tabular-nums ${
                    isFull
                      ? "text-red-600"
                      : isNearCapacity
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }`}
                >
                  {capacityPercentage ?? 0}% occupied
                </span>
              </div>

              {/* Segmented capacity progress bar */}

              <div
                role="progressbar"
                aria-label="Queue capacity utilization"
                aria-valuemin={0}
                aria-valuemax={maxCapacity}
                aria-valuenow={activeTicketCount}
                aria-valuetext={`${activeTicketCount} of ${maxCapacity} spaces occupied`}
                className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100"
              >
                <div
                  className="h-full shrink-0 bg-blue-500 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${waitingPercentage}%`,
                  }}
                />

                <div
                  className="h-full shrink-0 bg-emerald-500 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${servingPercentage}%`,
                  }}
                />
              </div>

              {/* Progress legend */}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <CapacityLegend
                  label={`${waitingCount.toLocaleString()} waiting`}
                  color="bg-blue-500"
                />

                <CapacityLegend
                  label={`${servingCount.toLocaleString()} serving`}
                  color="bg-emerald-500"
                />

                <CapacityLegend
                  label={`${(availableCapacity ?? 0).toLocaleString()} available`}
                  color="bg-gray-200"
                />
              </div>
            </div>
          )}

          {/* Capacity metrics */}

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-gray-100 pt-5 sm:gap-5">
            <CapacityMetric
              label="Active customers"
              value={activeTicketCount}
            />

            <CapacityMetric
              label="Available spaces"
              value={isUnlimited ? "Unlimited" : (availableCapacity ?? 0)}
              color={isFull ? "text-red-600" : "text-emerald-600"}
            />

            <CapacityMetric
              label="Maximum capacity"
              value={maxCapacity === null ? "Unlimited" : maxCapacity}
            />
          </div>

          {/* Capacity feedback */}

          {!isUnlimited && isFull ? (
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-red-700">
              <AlertTriangle className="mt-0.5 size-5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Maximum capacity reached
                </p>

                <p className="mt-1 text-xs leading-5">
                  No additional customers can join until a space becomes
                  available.
                </p>
              </div>
            </div>
          ) : isNearCapacity ? (
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-700">
              <AlertTriangle className="mt-0.5 size-5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Queue is approaching capacity
                </p>

                <p className="mt-1 text-xs leading-5">
                  Only {availableCapacity ?? 0}{" "}
                  {(availableCapacity ?? 0) === 1
                    ? "space remains"
                    : "spaces remain"}{" "}
                  in this queue.
                </p>
              </div>
            </div>
          ) : queue.isActive && queue.status === "OPEN" ? (
            <div className="mt-5 flex items-center gap-2 text-sm text-emerald-700">
              <CircleCheck className="size-4 shrink-0" />

              <span>Capacity is available for new customers.</span>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
