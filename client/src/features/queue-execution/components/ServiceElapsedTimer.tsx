import { Timer, Clock3, AlertTriangle } from "lucide-react";

import { useElapsedTime } from "../hooks/useElapsedTime";

import {
  formatElapsedTime,
  formatReadableElapsedTime,
  getServiceProgress,
} from "../utils/execution-time.utils";

interface ServiceElapsedTimerProps {
  status: "CALLED" | "IN_SERVICE";

  calledAt: string | null;

  startedAt: string | null;

  estimatedServiceDuration: number;

  isStale?: boolean;
}

export default function ServiceElapsedTimer({
  status,
  calledAt,
  startedAt,
  estimatedServiceDuration,
  isStale = false,
}: ServiceElapsedTimerProps) {
  const isInService = status === "IN_SERVICE";

  const timestamp = isInService ? startedAt : calledAt;

  const elapsedSeconds = useElapsedTime({
    startedAt: timestamp,
  });

  const progress =
    isInService && elapsedSeconds !== null
      ? getServiceProgress(elapsedSeconds, estimatedServiceDuration)
      : null;

  const isOverrun = progress?.isOverrun ?? false;

  const hasReachedEstimate = progress?.hasReachedEstimate ?? false;

  const Icon = isInService ? Timer : Clock3;

  const timerLabel = isInService ? "Service elapsed time" : "Time since called";

  const timerColor = isOverrun
    ? "text-red-600"
    : hasReachedEstimate
      ? "text-amber-600"
      : isInService
        ? "text-emerald-600"
        : "text-gray-900";

  const containerStyle = isOverrun
    ? "border-red-100 bg-red-50/60"
    : "border-gray-100 bg-gray-50";

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${containerStyle}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <Icon className="size-4" aria-hidden="true" />

          {timerLabel}
        </div>

        {isStale && (
          <span className="text-xs font-medium text-amber-600">
            Last known status
          </span>
        )}
      </div>

      <div
        role="timer"
        aria-label={timerLabel}
        aria-live="off"
        className={`mt-3 text-4xl font-bold tracking-tight tabular-nums ${timerColor}`}
      >
        {formatElapsedTime(elapsedSeconds)}
      </div>

      {elapsedSeconds === null ? (
        <p className="mt-3 text-xs leading-5 text-gray-500">
          The required timestamp is unavailable. Refresh the queue to retrieve
          the latest customer information.
        </p>
      ) : !isInService ? (
        <p className="mt-3 text-sm leading-6 text-gray-500">
          The customer has been called and is awaiting the start of service.
        </p>
      ) : progress ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
            <span>Estimated duration</span>

            <span className="font-medium text-gray-700">
              {estimatedServiceDuration} min
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Elapsed time relative to estimated service duration"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress.percentage)}
            className="h-2.5 overflow-hidden rounded-full bg-gray-200"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${
                isOverrun
                  ? "bg-red-500"
                  : hasReachedEstimate
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{
                width: `${progress.percentage}%`,
              }}
            />
          </div>

          {isOverrun ? (
            <div className="flex items-start gap-2 text-xs font-medium leading-5 text-red-600">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />

              <span>
                {formatReadableElapsedTime(progress.overrunSeconds)} over
                estimated duration
              </span>
            </div>
          ) : hasReachedEstimate ? (
            <p className="text-xs font-medium text-amber-600">
              Estimated service duration reached.
            </p>
          ) : (
            <p className="text-xs text-gray-500">
              Approximately{" "}
              {formatReadableElapsedTime(progress.remainingSeconds)} remaining
            </p>
          )}

          {isStale && (
            <p className="text-xs leading-5 text-amber-700">
              This timer is based on the last confirmed service timestamp. The
              customer's current status may have changed.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-xs text-gray-500">
          Estimated service duration is unavailable.
        </p>
      )}
    </div>
  );
}
