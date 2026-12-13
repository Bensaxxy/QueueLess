import { Infinity as InfinityIcon } from "lucide-react";

import { cn } from "../../../lib/utils";

interface QueueCapacityProps {
  activeTicketCount: number;
  maxCapacity: number | null;
}

export default function QueueCapacity({
  activeTicketCount,
  maxCapacity,
}: QueueCapacityProps) {
  const isUnlimited = maxCapacity === null;

  const percentage =
    maxCapacity !== null && maxCapacity > 0
      ? Math.min(100, (activeTicketCount / maxCapacity) * 100)
      : 0;

  const isFull = maxCapacity !== null && activeTicketCount >= maxCapacity;

  const isNearlyFull = percentage >= 80;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-gray-500">Queue capacity</span>

        <span className="flex items-center gap-1 text-sm font-semibold text-gray-900">
          {activeTicketCount}

          <span className="font-normal text-gray-400">/</span>

          {isUnlimited ? <InfinityIcon className="size-4" /> : maxCapacity}
        </span>
      </div>

      {isUnlimited ? (
        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
          <InfinityIcon className="size-4" />
          Unlimited queue capacity
        </div>
      ) : (
        <>
          <div
            role="progressbar"
            aria-label="Queue capacity"
            aria-valuemin={0}
            aria-valuemax={maxCapacity}
            aria-valuenow={Math.min(activeTicketCount, maxCapacity)}
            className="h-2 overflow-hidden rounded-full bg-gray-100"
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",

                isFull
                  ? "bg-red-500"
                  : isNearlyFull
                    ? "bg-amber-500"
                    : "bg-emerald-600",
              )}
              style={{
                width: `${percentage}%`,
              }}
            />
          </div>

          <p
            className={cn(
              "text-xs",
              isFull ? "font-medium text-red-600" : "text-gray-500",
            )}
          >
            {isFull
              ? "Queue is full"
              : `${Math.max(
                  0,
                  maxCapacity - activeTicketCount,
                )} available spaces`}
          </p>
        </>
      )}
    </div>
  );
}
