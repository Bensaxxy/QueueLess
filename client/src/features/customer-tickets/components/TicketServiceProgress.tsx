
import {
  BellRing,
  Scissors,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import type {
  CustomerTicket,
  QueueEstimation,
} from "../types/customer-ticket.types";

interface TicketServiceProgressProps {
  ticket: CustomerTicket;
  estimation?: QueueEstimation;
  isStale?: boolean;
}

const TicketServiceProgress = ({
  ticket,
  estimation,
  isStale = false,
}: TicketServiceProgressProps) => {
  if (isStale) {
    return null;
  }

  if (ticket.status === "CALLED") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5"
      >
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100">
          <BellRing className="size-6 text-amber-600" />
        </div>

        <div>
          <h3 className="font-semibold text-amber-900">
            It's your turn!
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-amber-800">
            Please proceed to the service area
            and present your ticket number.
          </p>
        </div>
      </div>
    );
  }

  if (ticket.status === "IN_SERVICE") {
    const duration =
      ticket.estimatedServiceDuration;

    const remaining =
      estimation?.currentServiceRemainingMinutes ??
      null;

    const hasValidDuration =
      Number.isFinite(duration) &&
      duration > 0;

    const hasProgress =
      remaining !== null &&
      Number.isFinite(remaining) &&
      remaining >= 0 &&
      hasValidDuration;

    const elapsed = hasProgress
      ? Math.max(0, duration - remaining)
      : null;

    const progress =
      elapsed !== null
        ? Math.min(
            100,
            Math.max(
              0,
              (elapsed / duration) * 100
            )
          )
        : null;

    return (
      <section className="rounded-2xl border border-purple-100 bg-purple-50 p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-purple-100">
            <Scissors className="size-5 text-purple-600" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-purple-900">
              Service in progress
            </h3>

            <p className="mt-0.5 text-xs text-purple-700">
              You are currently being served.
            </p>
          </div>
        </div>

        {progress !== null &&
          elapsed !== null && (
            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-purple-700">
                <span>
                  {elapsed} min elapsed
                </span>

                <span>
                  {duration} min estimated
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Estimated service duration elapsed"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="h-2 overflow-hidden rounded-full bg-purple-100"
              >
                <div
                  className="h-full rounded-full bg-purple-600 transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

              <div className="flex items-start gap-2 text-xs text-purple-700">
                <Clock3 className="mt-0.5 size-3.5 shrink-0" />

                <p>
                  {remaining === 0
                    ? "The estimated service duration has elapsed. Your service is still in progress."
                    : `Approximately ${remaining} minutes remaining.`}
                </p>
              </div>
            </div>
          )}
      </section>
    );
  }

  if (ticket.status === "COMPLETED") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-600" />

        <div>
          <h3 className="font-semibold text-emerald-900">
            Service completed
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-emerald-700">
            Your service has been completed
            successfully. Thank you for using
            QueueLess.
          </p>
        </div>
      </div>
    );
  }

  return null;
};

export default TicketServiceProgress;
