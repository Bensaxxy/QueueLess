
import {
  Clock3,
  UsersRound,
  CalendarClock,
  Info,
  WifiOff,
} from "lucide-react";

import {
  formatEstimatedWait,
  formatQueuePosition,
  formatEstimatedStartTime,
} from "../utils/queue-estimation";

import type {
  QueueEstimation,
} from "../types/customer-ticket.types";

import QueuePositionVisual from "./QueuePositionVisual";

import QueueEstimationNotice from "./QueueEstimationNotice";

interface QueueEstimationCardProps {
  estimation?: QueueEstimation;
  timezone: string;
  isStale?: boolean;
}

const QueueEstimationCard = ({
  estimation,
  timezone,
  isStale = false,
}: QueueEstimationCardProps) => {
  if (!estimation) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"
      >
        <Info className="mt-0.5 size-5 shrink-0 text-gray-500" />

        <div>
          <p className="text-sm font-semibold text-gray-900">
            Queue information unavailable
          </p>

          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Your queue position and waiting time
            could not be retrieved.
          </p>
        </div>
      </div>
    );
  }

  const {
    position,
    peopleAhead,
    estimatedWaitMinutes,
    estimatedServiceStartAt,
    isEstimateAvailable,
    reason,
  } = estimation;

  const canDisplayEstimate =
    isEstimateAvailable &&
    estimatedWaitMinutes !== null &&
    !isStale;

  const estimatedStart =
    canDisplayEstimate
      ? formatEstimatedStartTime(
          estimatedServiceStartAt,
          timezone
        )
      : null;

  const isNext =
    peopleAhead === 0 &&
    position === 1;

  return (
    <section
      aria-label="Queue position and estimated waiting time"
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50">
            <UsersRound className="size-5 text-emerald-600" />
          </div>

          <p className="mt-3 text-xs font-medium text-gray-500">
            People ahead
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
            {peopleAhead ?? "—"}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            {position !== null
              ? `Position ${formatQueuePosition(position)}`
              : "Position unavailable"}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-50">
            <Clock3 className="size-5 text-emerald-600" />
          </div>

          <p className="mt-3 text-xs font-medium text-gray-500">
            Estimated wait
          </p>

          <p className="mt-2 break-words text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {canDisplayEstimate
              ? formatEstimatedWait(
                  estimatedWaitMinutes
                )
              : "—"}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            {isStale
              ? "Awaiting update"
              : canDisplayEstimate
                ? "Approximate"
                : "Unavailable"}
          </p>
        </div>
      </div>

      {isStale ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4"
        >
          <WifiOff className="mt-0.5 size-4 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              Last known queue position
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Your displayed position may have
              changed. Waiting-time estimates
              will return when fresh information
              is available.
            </p>
          </div>
        </div>
      ) : (
        <QueueEstimationNotice reason={reason} />
      )}

      {peopleAhead !== null && (
        <QueuePositionVisual
          peopleAhead={peopleAhead}
        />
      )}

      {estimatedStart &&
        estimatedWaitMinutes !== null &&
        estimatedWaitMinutes > 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <CalendarClock className="size-5 shrink-0 text-emerald-600" />

            <div className="min-w-0 flex-1">
              <p className="text-xs text-emerald-700">
                Estimated service start
              </p>

              <p className="mt-1 text-sm font-semibold text-emerald-900">
                {estimatedStart}
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                Business local time
              </p>
            </div>
          </div>
        )}

      {isNext && canDisplayEstimate && (
        <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
          <Info className="mt-0.5 size-5 shrink-0 text-emerald-600" />

          <div>
            <p className="text-sm font-semibold text-emerald-900">
              You're next in line
            </p>

            <p className="mt-1 text-xs leading-relaxed text-emerald-700">
              Please stay ready and wait for the
              business to call your ticket.
            </p>
          </div>
        </div>
      )}

      {canDisplayEstimate && (
        <p className="px-1 text-xs leading-relaxed text-gray-400">
          Waiting times are estimates and may
          change depending on service duration
          and business availability.
        </p>
      )}
    </section>
  );
};

export default QueueEstimationCard;
