import { CalendarClock, Clock3, UserRound } from "lucide-react";

import Modal from "../../../components/ui/Modal";

import TicketStatusBadge from "./TicketStatusBadge";

import type { CustomerTicketResponse } from "../types/customer-ticket.types";

interface CustomerTicketModalProps {
  open: boolean;
  data: CustomerTicketResponse;
  onClose: () => void;
}

const formatJoinedAt = (value: string, timezone: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  }).format(date);
};

const CustomerTicketModal = ({
  open,
  data,
  onClose,
}: CustomerTicketModalProps) => {
  const { ticket, business, queue } = data;

  return (
    <Modal
      open={open}
      title="Your ticket details"
      description={`${business.name} · ${queue.name}`}
      onClose={onClose}
      className="max-w-lg"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Ticket number
            </p>
            <p className="mt-1 break-all text-2xl font-bold text-emerald-800">
              {ticket.ticketCode}
            </p>
          </div>
          <TicketStatusBadge status={ticket.status} />
        </div>

        <section className="space-y-4 rounded-xl border border-gray-200 p-4">
          <div className="flex items-start gap-3">
            <UserRound className="mt-0.5 size-4 shrink-0 text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-500">Customer</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                {ticket.customerName}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-500">Service</p>
              <p className="mt-1 break-words text-sm font-semibold text-gray-900">
                {ticket.serviceName}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Estimated duration: {ticket.estimatedServiceDuration} minutes
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-500">Joined queue</p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {formatJoinedAt(ticket.joinedAt, business.timezone)}
              </p>
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
};

export default CustomerTicketModal;
