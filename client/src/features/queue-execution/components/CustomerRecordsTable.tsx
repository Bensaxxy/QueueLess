import { Clock3 } from "lucide-react";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import CustomerRecordActions from "./CustomerRecordActions";

import { formatDuration } from "../utils/queue-execution.utils";

import { formatExecutionDateTime } from "../utils/execution-time.utils";

import type { BusinessTicket } from "../types/queue-execution.types";

import type {
  CustomerRecordActionHandler,
  CustomerRecordDetailsHandler,
} from "../types/customer-records.types";

interface CustomerRecordsTableProps {
  tickets: BusinessTicket[];

  canExecute: boolean;

  isActionPending?: boolean;

  onAction?: CustomerRecordActionHandler;

  onViewDetails?: CustomerRecordDetailsHandler;
}

export default function CustomerRecordsTable({
  tickets,
  canExecute,
  isActionPending = false,
  onAction,
  onViewDetails,
}: CustomerRecordsTableProps) {
  return (
    <div className="hidden rounded-xl border border-gray-200 xl:block">
      <table className="w-full table-fixed text-left">
        <thead className="bg-gray-50">
          <tr className="text-xs font-semibold text-gray-500">
            <th scope="col" className="w-[13%] rounded-tl-xl px-4 py-4">
              Ticket
            </th>

            <th scope="col" className="w-[23%] px-4 py-4">
              Customer
            </th>

            <th scope="col" className="w-[23%] px-4 py-4">
              Service
            </th>

            <th scope="col" className="w-[16%] px-4 py-4">
              Status
            </th>

            <th scope="col" className="w-[18%] px-4 py-4">
              Last updated
            </th>

            <th
              scope="col"
              className="w-[7%] rounded-tr-xl px-2 py-4 text-center"
            >
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              className="transition-colors hover:bg-gray-50/60"
            >
              {/* Ticket number */}

              <td className="px-4 py-4 align-top">
                <span className="inline-block max-w-full break-all rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                  {ticket.ticketCode}
                </span>
              </td>

              {/* Customer information */}

              <td className="px-4 py-4 align-top">
                <p className="break-words text-sm font-semibold text-gray-900">
                  {ticket.customerName}
                </p>

                {ticket.customerEmail && (
                  <p
                    title={ticket.customerEmail}
                    className="mt-1 truncate text-xs text-gray-500"
                  >
                    {ticket.customerEmail}
                  </p>
                )}

                {!ticket.customerEmail && ticket.customerPhone && (
                  <p className="mt-1 break-all text-xs text-gray-500">
                    {ticket.customerPhone}
                  </p>
                )}
              </td>

              {/* Service information */}

              <td className="px-4 py-4 align-top">
                <p className="break-words text-sm font-medium text-gray-700">
                  {ticket.serviceName}
                </p>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500">
                  <Clock3 className="size-3.5 shrink-0" />

                  {formatDuration(ticket.estimatedServiceDuration)}
                </div>
              </td>

              {/* Ticket status */}

              <td className="px-4 py-4 align-top">
                <TicketStatusBadge status={ticket.status} />
              </td>

              {/* Last updated */}

              <td className="px-4 py-4 align-top">
                <p className="break-words text-xs leading-5 text-gray-500">
                  {formatExecutionDateTime(ticket.updatedAt)}
                </p>
              </td>

              {/* Actions */}

              <td className="px-2 py-3 text-center align-top">
                <CustomerRecordActions
                  ticket={ticket}
                  canExecute={canExecute}
                  isActionPending={isActionPending}
                  onAction={onAction}
                  onViewDetails={onViewDetails}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
