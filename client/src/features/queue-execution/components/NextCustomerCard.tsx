import {
  ListOrdered,
  Megaphone,
  RefreshCw,
  Clock3,
  CalendarDays,
  Timer,
  Info,
  Eye,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import CustomerEmptyState from "./CustomerEmptyState";

import { useElapsedTime } from "../hooks/useElapsedTime";

import {
  formatElapsedTime,
  formatExecutionDateTime,
} from "../utils/execution-time.utils";

import { formatDuration } from "../utils/queue-execution.utils";

import type { BusinessTicket } from "../types/queue-execution.types";
import type { ExecutionAction } from "../types/execution-actions.types";

interface NextCustomerCardProps {
  customer: BusinessTicket | null;

  canExecute: boolean;

  canCallNext: boolean;

  hasActiveCustomer: boolean;

  isStale?: boolean;

  isActionPending?: boolean;

  pendingAction?: ExecutionAction | null;
  onViewDetails?: (ticket: BusinessTicket) => void;

  onCallNext?: (ticket: BusinessTicket) => void;
}

export default function NextCustomerCard({
  customer,
  canExecute,
  canCallNext,
  hasActiveCustomer,
  isStale = false,
  isActionPending = false,
  pendingAction = null,
  onViewDetails,
  onCallNext,
}: NextCustomerCardProps) {
  const isWaiting = customer?.status === "WAITING";

  const waitingSeconds = useElapsedTime({
    startedAt: customer?.queuedAt,

    enabled: isWaiting,
  });

  const canCallCustomer =
    customer !== null &&
    isWaiting &&
    canExecute &&
    canCallNext &&
    customer.actions.canCall &&
    !hasActiveCustomer &&
    !isStale &&
    !isActionPending &&
    Boolean(onCallNext);

  let actionMessage: string | null = null;

  if (isActionPending) {
    actionMessage = "Processing customer action...";
  } else if (isStale) {
    actionMessage =
      "Refresh the queue to confirm the latest customer information.";
  } else if (!canExecute) {
    actionMessage = "Customer execution is currently unavailable.";
  } else if (hasActiveCustomer) {
    actionMessage =
      "Finish processing the current customer before calling the next one.";
  } else if (!canCallNext || !customer?.actions.canCall) {
    actionMessage = "This customer cannot be called at the moment.";
  } else if (!onCallNext) {
    actionMessage =
      "Customer execution controls will be available once connected.";
  }

  return (
    <section
      aria-labelledby="next-customer-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}

      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ListOrdered className="size-5" />
        </div>

        <div>
          <h2
            id="next-customer-heading"
            className="font-semibold text-gray-900"
          >
            Next customer
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            The next customer in the waiting queue.
          </p>
        </div>
      </div>

      {!customer ? (
        <CustomerEmptyState
          icon={ListOrdered}
          title="No waiting customers"
          description="The next customer will appear here automatically when someone joins the queue."
        />
      ) : !isWaiting ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-700"
        >
          The next customer's waiting status could not be confirmed. Refresh the
          queue before continuing.
        </div>
      ) : (
        <div className="mt-5 flex flex-1 flex-col border-t border-gray-100 pt-5">
          {/* Ticket information */}

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Ticket number
              </p>

              <p className="mt-2 break-all text-4xl font-bold tracking-tight text-gray-900">
                {customer.ticketCode}
              </p>
            </div>

            <TicketStatusBadge status={customer.status} />
          </div>

          {/* Customer information */}

          <div className="mt-5">
            <h3 className="break-words text-xl font-semibold text-gray-900">
              {customer.customerName}
            </h3>

            <p className="mt-1 break-words text-sm text-gray-500">
              {customer.serviceName}
            </p>
          </div>

          {/* Queue information */}

          <div className="mt-5 space-y-3">
            <div className="flex items-start gap-2 text-sm text-gray-500">
              <Clock3 className="mt-0.5 size-4 shrink-0" />

              <span>
                Estimated duration:{" "}
                <span className="font-medium text-gray-700">
                  {formatDuration(customer.estimatedServiceDuration)}
                </span>
              </span>
            </div>

            <div className="flex items-start gap-2 text-sm text-gray-500">
              <CalendarDays className="mt-0.5 size-4 shrink-0" />

              <span>
                Queued:{" "}
                <span className="font-medium text-gray-700">
                  {formatExecutionDateTime(customer.queuedAt)}
                </span>
              </span>
            </div>
          </div>

          {/* Waiting timer */}

          <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <Timer className="size-4" />
                Waiting time
              </div>

              {isStale && (
                <span className="text-xs text-amber-600">
                  Last known status
                </span>
              )}
            </div>

            <div
              role="timer"
              aria-label="Customer waiting time"
              aria-live="off"
              className="mt-3 text-4xl font-bold tracking-tight text-gray-900 tabular-nums"
            >
              {formatElapsedTime(waitingSeconds)}
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500">
              Time spent waiting since the customer entered their current queue
              position.
            </p>

            {isStale && (
              <p className="mt-2 text-xs leading-5 text-amber-700">
                The customer's waiting status may have changed since the last
                update.
              </p>
            )}
          </div>

          {/* Queue position */}

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-medium text-blue-700">
            <ListOrdered className="size-4 shrink-0" />
            First in the waiting queue
          </div>

          {/* Call next action */}

          <div className="mt-auto space-y-3 pt-5">
            <Button
              fullWidth
              disabled={!canCallCustomer}
              onClick={() => onCallNext?.(customer)}
            >
              {pendingAction === "CALL_NEXT" ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  Calling customer...
                </>
              ) : (
                <>
                  <Megaphone className="size-4" />
                  Call next customer
                </>
              )}
            </Button>

            {onViewDetails && (
              <Button
                variant="ghost"
                fullWidth
                onClick={() => onViewDetails(customer)}
              >
                <Eye className="size-4" />
                View customer details
              </Button>
            )}

            {actionMessage && (
              <div className="flex items-start gap-2 text-xs leading-5 text-gray-500">
                <Info className="mt-0.5 size-4 shrink-0" />

                <span>{actionMessage}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
