import {
  Mail,
  Phone,
  Clock3,
  RefreshCw,
  AlertCircle,
  UserRound,
  WifiOff,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";

import Button from "../../../components/ui/Button";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import CustomerLifecycleTimeline from "./CustomerLifecycleTimeline";

import { useQueueTicket } from "../hooks/useQueueTicket";

import {
  formatDuration,
  getCustomerInitials,
  isPermanentExecutionError,
} from "../utils/queue-execution.utils";

import {
  formatActualDuration,
  getActualWaitingDuration,
  getActualServiceDuration,
  getTimeToCall,
} from "../utils/customer-details.utils";

import { formatExecutionDateTime } from "../utils/execution-time.utils";

import type { SelectedCustomerDetails } from "../types/execution-confirmation.types";

interface CustomerDetailsModalProps {
  selection: SelectedCustomerDetails | null;

  isOnline: boolean;

  currentRevision: number;

  onClose: () => void;
}

interface DetailMetricProps {
  label: string;

  value: string;
}

function DetailMetric({ label, value }: DetailMetricProps) {
  return (
    <div className="min-w-0 rounded-xl bg-gray-50 p-3">
      <p className="text-xs leading-5 text-gray-500">{label}</p>

      <p className="mt-2 break-words text-sm font-semibold text-gray-900">
        {value}
      </p>
    </div>
  );
}

function CustomerDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer details"
      className="animate-pulse space-y-5 p-5 motion-reduce:animate-none sm:p-6"
    >
      <div className="flex items-center gap-4">
        <div className="size-14 rounded-xl bg-gray-200" />

        <div className="flex-1 space-y-3">
          <div className="h-5 w-40 max-w-full rounded bg-gray-200" />

          <div className="h-4 w-20 rounded bg-gray-100" />
        </div>
      </div>

      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-xl border border-gray-200 p-4"
        >
          <div className="h-4 w-32 rounded bg-gray-200" />

          <div className="h-4 w-full rounded bg-gray-100" />

          <div className="h-4 w-2/3 rounded bg-gray-100" />
        </div>
      ))}
    </div>
  );
}

export default function CustomerDetailsModal({
  selection,
  isOnline,
  currentRevision,
  onClose,
}: CustomerDetailsModalProps) {
  const detailsQuery = useQueueTicket(
    selection?.businessId ?? "",

    selection?.queueId ?? "",

    selection?.ticketId ?? "",

    Boolean(selection),
  );

  const response = detailsQuery.data;

  const ticket = response?.ticket;

  const hasPermanentError =
    detailsQuery.isError && isPermanentExecutionError(detailsQuery.error);

  const hasRevisionMismatch =
    response !== undefined && response.executionRevision !== currentRevision;

  const showLoading = detailsQuery.isPending && isOnline && !ticket;

  const showError =
    hasPermanentError || (!ticket && (detailsQuery.isError || !isOnline));

  const waitingDuration = ticket ? getActualWaitingDuration(ticket) : null;

  const serviceDuration = ticket ? getActualServiceDuration(ticket) : null;

  const timeToCall = ticket ? getTimeToCall(ticket) : null;

  return (
    <Modal
      open={Boolean(selection)}
      title="Customer details"
      description="View customer information and ticket activity."
      onClose={onClose}
      className="max-w-2xl"
    >
      {showLoading ? (
        <CustomerDetailsSkeleton />
      ) : showError ? (
        <div
          role="alert"
          className="flex flex-col items-center px-6 py-12 text-center"
        >
          <div className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            {!isOnline ? (
              <WifiOff className="size-6" />
            ) : (
              <AlertCircle className="size-6" />
            )}
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            {!isOnline ? "You're offline" : "Customer details unavailable"}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {!isOnline
              ? "Reconnect to the internet to retrieve customer information."
              : hasPermanentError
                ? "This customer record could not be accessed."
                : "Unable to retrieve customer details. Please try again."}
          </p>

          {!hasPermanentError && (
            <Button
              variant="outline"
              className="mt-5"
              disabled={!isOnline || detailsQuery.isFetching}
              onClick={() => void detailsQuery.refetch()}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          )}
        </div>
      ) : ticket ? (
        <div className="space-y-6 p-5 sm:p-6">
          {/* Customer header */}

          <div className="flex flex-wrap items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-lg font-bold text-emerald-600">
              {getCustomerInitials(ticket.customerName)}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="break-words text-lg font-semibold text-gray-900">
                {ticket.customerName}
              </h3>

              <p className="mt-1 break-all text-sm font-semibold text-emerald-600">
                {ticket.ticketCode}
              </p>
            </div>

            <TicketStatusBadge status={ticket.status} />
          </div>

          {/* Data freshness */}

          {(!isOnline ||
            detailsQuery.isError ||
            detailsQuery.isPaused ||
            hasRevisionMismatch) && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />

              <span>
                Customer information may be outdated. Refresh to confirm the
                latest ticket details.
              </span>
            </div>
          )}

          {/* Contact information */}

          <section className="space-y-4 rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2">
              <UserRound className="size-4 text-gray-500" />

              <h3 className="text-sm font-semibold text-gray-900">
                Contact information
              </h3>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-gray-400" />

              <div className="min-w-0">
                <p className="text-xs text-gray-500">Email address</p>

                <p className="mt-1 break-all text-sm text-gray-700">
                  {ticket.customerEmail || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-gray-400" />

              <div className="min-w-0">
                <p className="text-xs text-gray-500">Phone number</p>

                <p className="mt-1 break-all text-sm text-gray-700">
                  {ticket.customerPhone || "Not provided"}
                </p>
              </div>
            </div>
          </section>

          {/* Service information */}

          <section className="space-y-4 rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2">
              <Clock3 className="size-4 text-gray-500" />

              <h3 className="text-sm font-semibold text-gray-900">
                Service information
              </h3>
            </div>

            <div>
              <p className="text-xs text-gray-500">Requested service</p>

              <p className="mt-1 break-words text-sm font-medium text-gray-900">
                {ticket.serviceName}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <DetailMetric
                label="Estimated duration"
                value={formatDuration(ticket.estimatedServiceDuration)}
              />

              <DetailMetric
                label="Actual waiting time"
                value={
                  waitingDuration === null &&
                  (ticket.status === "WAITING" || ticket.status === "CALLED")
                    ? "Still waiting"
                    : formatActualDuration(waitingDuration)
                }
              />

              <DetailMetric
                label="Actual service duration"
                value={
                  ticket.status === "IN_SERVICE"
                    ? "In progress"
                    : formatActualDuration(serviceDuration)
                }
              />

              <DetailMetric
                label="Time to call"
                value={formatActualDuration(timeToCall)}
              />
            </div>

            <p className="text-xs leading-5 text-gray-500">
              Waiting time is measured from the customer's latest queue entry
              until service starts or their waiting attempt ends.
            </p>
          </section>

          {/* Ticket lifecycle */}

          <CustomerLifecycleTimeline ticket={ticket} />

          {/* Last updated */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-xs leading-5 text-gray-500">
              Last updated: {formatExecutionDateTime(ticket.updatedAt)}
            </p>

            <Button
              variant="ghost"
              size="sm"
              disabled={!isOnline || detailsQuery.isFetching}
              onClick={() => void detailsQuery.refetch()}
            >
              <RefreshCw
                className={`size-4 ${
                  detailsQuery.isFetching ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
          </div>
        </div>
      ) : null}

      <footer className="flex justify-end border-t border-gray-100 p-5 sm:p-6">
        <Button variant="outline" onClick={onClose}>
          Close details
        </Button>
      </footer>
    </Modal>
  );
}
