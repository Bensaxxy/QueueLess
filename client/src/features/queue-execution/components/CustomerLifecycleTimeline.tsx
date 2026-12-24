import {
  Ticket,
  ListOrdered,
  Megaphone,
  Play,
  CircleCheck,
  SkipForward,
  XCircle,
} from "lucide-react";

import { getCustomerLifecycleEvents } from "../utils/customer-details.utils";

import { formatExecutionDateTime } from "../utils/execution-time.utils";

import type { BusinessTicket } from "../types/queue-execution.types";

interface CustomerLifecycleTimelineProps {
  ticket: BusinessTicket;
}

const EVENT_STYLES = {
  joined: {
    Icon: Ticket,
    color: "bg-blue-50 text-blue-600",
  },

  queued: {
    Icon: ListOrdered,
    color: "bg-blue-50 text-blue-600",
  },

  called: {
    Icon: Megaphone,
    color: "bg-amber-50 text-amber-600",
  },

  started: {
    Icon: Play,
    color: "bg-emerald-50 text-emerald-600",
  },

  completed: {
    Icon: CircleCheck,
    color: "bg-emerald-50 text-emerald-600",
  },

  skipped: {
    Icon: SkipForward,
    color: "bg-amber-50 text-amber-600",
  },

  cancelled: {
    Icon: XCircle,
    color: "bg-red-50 text-red-600",
  },
};

export default function CustomerLifecycleTimeline({
  ticket,
}: CustomerLifecycleTimelineProps) {
  const events = getCustomerLifecycleEvents(ticket);

  return (
    <section aria-label="Customer ticket lifecycle" className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-gray-900">Ticket activity</h3>

        <p className="mt-1 text-xs leading-5 text-gray-500">
          Recorded events for this ticket's current lifecycle.
        </p>
      </div>

      {events.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
          No activity information is available.
        </p>
      ) : (
        <ol className="space-y-0">
          {events.map((event, index) => {
            const styles = EVENT_STYLES[event.type];

            const Icon = styles.Icon;

            const isLast = index === events.length - 1;

            return (
              <li key={event.id} className="relative flex gap-4">
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-[19px] top-10 w-px bg-gray-200"
                  />
                )}

                <div
                  className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-xl ${styles.color}`}
                >
                  <Icon className="size-4" />
                </div>

                <div className={`min-w-0 flex-1 ${isLast ? "" : "pb-6"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="text-sm font-medium text-gray-900">
                      {event.title}
                    </h4>

                    <time
                      dateTime={event.timestamp}
                      className="text-xs leading-5 text-gray-500"
                    >
                      {formatExecutionDateTime(event.timestamp)}
                    </time>
                  </div>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {event.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
