import {
  UserCheck,
  Play,
  CircleCheck,
  SkipForward,
  XCircle,
  Clock3,
  Mail,
  Phone,
  Eye,
  CalendarDays,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import ServiceElapsedTimer from "./ServiceElapsedTimer";

import CustomerEmptyState from "./CustomerEmptyState";

import type { BusinessTicket } from "../types/queue-execution.types";

import { formatDuration } from "../utils/queue-execution.utils";

import { formatExecutionDateTime } from "../utils/execution-time.utils";

interface CurrentCustomerCardProps {
  customer: BusinessTicket | null;

  canExecute: boolean;

  isStale?: boolean;

  isActionPending?: boolean;

  onStartService?: (ticket: BusinessTicket) => void;

  onCompleteService?: (ticket: BusinessTicket) => void;

  onSkipCustomer?: (ticket: BusinessTicket) => void;
  onViewDetails?: (ticket: BusinessTicket) => void;
  onCancelCustomer?: (ticket: BusinessTicket) => void;
}

export default function CurrentCustomerCard({
  customer,
  canExecute,
  isStale = false,
  isActionPending = false,
  onStartService,
  onCompleteService,
  onSkipCustomer,
  onViewDetails,
  onCancelCustomer,
}: CurrentCustomerCardProps) {
  const actionsDisabled = !canExecute || isStale || isActionPending;

  const isCalled = customer?.status === "CALLED";

  const isInService = customer?.status === "IN_SERVICE";

  const hasValidCustomer = customer !== null && (isCalled || isInService);

  return (
    <section
      aria-labelledby="current-customer-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}

      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <UserCheck className="size-5" />
        </div>

        <div>
          <h2
            id="current-customer-heading"
            className="font-semibold text-gray-900"
          >
            Current customer
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage the customer being attended to.
          </p>
        </div>
      </div>

      {!customer ? (
        <CustomerEmptyState
          icon={UserCheck}
          title="No current customer"
          description="Call the next customer from the waiting queue to begin processing their ticket."
        />
      ) : !hasValidCustomer ? (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-700"
        >
          The current customer's status could not be confirmed. Refresh the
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

              <p className="mt-2 break-all text-4xl font-bold tracking-tight text-emerald-600">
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

          {/* Contact information */}

          {(customer.customerEmail || customer.customerPhone) && (
            <div className="mt-4 space-y-3">
              {customer.customerEmail && (
                <div className="flex items-start gap-2 text-sm text-gray-500">
                  <Mail className="mt-0.5 size-4 shrink-0" />

                  <span className="min-w-0 break-all">
                    {customer.customerEmail}
                  </span>
                </div>
              )}

              {customer.customerPhone && (
                <div className="flex items-start gap-2 text-sm text-gray-500">
                  <Phone className="mt-0.5 size-4 shrink-0" />

                  <span className="break-all">{customer.customerPhone}</span>
                </div>
              )}
            </div>
          )}

          {/* Service information */}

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
                {isInService ? "Started: " : "Called: "}

                <span className="font-medium text-gray-700">
                  {formatExecutionDateTime(
                    isInService ? customer.startedAt : customer.calledAt,
                  )}
                </span>
              </span>
            </div>
          </div>

          {/* Service timer */}

          <div className="mt-5">
            <ServiceElapsedTimer
              status={isInService ? "IN_SERVICE" : "CALLED"}
              calledAt={customer.calledAt}
              startedAt={customer.startedAt}
              estimatedServiceDuration={customer.estimatedServiceDuration}
              isStale={isStale}
            />
          </div>

          {/* Customer actions */}

          <div className="mt-auto space-y-3 pt-5">
            {isCalled && (
              <>
                <Button
                  fullWidth
                  className="min-h-11"
                  disabled={
                    actionsDisabled ||
                    !customer.actions.canStart ||
                    !onStartService
                  }
                  onClick={() => onStartService?.(customer)}
                >
                  <Play className="size-4" />
                  Start service
                </Button>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    disabled={
                      actionsDisabled ||
                      !customer.actions.canSkip ||
                      !onSkipCustomer
                    }
                    onClick={() => onSkipCustomer?.(customer)}
                  >
                    <SkipForward className="size-4" />
                    Skip
                  </Button>

                  <Button
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    disabled={
                      actionsDisabled ||
                      !customer.actions.canCancel ||
                      !onCancelCustomer
                    }
                    onClick={() => onCancelCustomer?.(customer)}
                  >
                    <XCircle className="size-4" />
                    Cancel
                  </Button>
                </div>
              </>
            )}

            {isInService && (
              <Button
                fullWidth
                disabled={
                  actionsDisabled ||
                  !customer.actions.canComplete ||
                  !onCompleteService
                }
                onClick={() => onCompleteService?.(customer)}
              >
                <CircleCheck className="size-4" />
                Complete service
              </Button>
            )}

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

            {isActionPending && (
              <p role="status" className="text-center text-xs text-gray-500">
                Processing customer action...
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
