import { Clock3, CalendarDays, Mail, Phone } from "lucide-react";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import CustomerRecordActions from "./CustomerRecordActions";

import { formatDuration } from "../utils/queue-execution.utils";

import { formatExecutionDateTime } from "../utils/execution-time.utils";

import type { BusinessTicket } from "../types/queue-execution.types";

import type {
  CustomerRecordActionHandler,
  CustomerRecordDetailsHandler,
} from "../types/customer-records.types";

interface CustomerRecordCardProps {
  ticket: BusinessTicket;

  canExecute: boolean;

  isActionPending?: boolean;

  onAction?: CustomerRecordActionHandler;

  onViewDetails?: CustomerRecordDetailsHandler;
}

export default function CustomerRecordCard({
  ticket,
  canExecute,
  isActionPending = false,
  onAction,
  onViewDetails,
}: CustomerRecordCardProps) {
  return (
    <article className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
      {/* Header */}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-block max-w-full break-all rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
            {ticket.ticketCode}
          </span>

          <h3 className="mt-3 break-words font-semibold text-gray-900">
            {ticket.customerName}
          </h3>

          <p className="mt-1 break-words text-sm text-gray-500">
            {ticket.serviceName}
          </p>
        </div>

        <div className="flex shrink-0 items-start gap-1">
          <TicketStatusBadge status={ticket.status} />

          <CustomerRecordActions
            ticket={ticket}
            canExecute={canExecute}
            isActionPending={isActionPending}
            onAction={onAction}
            onViewDetails={onViewDetails}
          />
        </div>
      </div>

      {/* Customer contact */}

      {(ticket.customerEmail || ticket.customerPhone) && (
        <div className="mt-4 space-y-2">
          {ticket.customerEmail && (
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <Mail className="size-4 shrink-0" />

              <span className="min-w-0 break-all">{ticket.customerEmail}</span>
            </div>
          )}

          {ticket.customerPhone && (
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <Phone className="size-4 shrink-0" />

              <span className="break-all">{ticket.customerPhone}</span>
            </div>
          )}
        </div>
      )}

      {/* Service information */}

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock3 className="size-3.5 shrink-0" />
            Duration
          </div>

          <p className="mt-1.5 text-sm font-medium text-gray-700">
            {formatDuration(ticket.estimatedServiceDuration)}
          </p>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <CalendarDays className="size-3.5 shrink-0" />
            Last updated
          </div>

          <p className="mt-1.5 break-words text-xs leading-5 text-gray-700">
            {formatExecutionDateTime(ticket.updatedAt)}
          </p>
        </div>
      </div>
    </article>
  );
}
