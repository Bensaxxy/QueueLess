import { useState } from "react";

import {
  BellRing,
  CheckCircle2,
  Clock3,
  CircleX,
  MapPin,
  Scissors,
  SkipForward,
  Ticket,
  UserRound,
  CalendarDays,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import { TICKET_STATUS_CONFIG } from "../constants/customer-ticket.constants";

import type { CustomerTicketResponse } from "../types/customer-ticket.types";

import TicketStatusBadge from "./TicketStatusBadge";

import QueueEstimationCard from "./QueueEstimationCard";

import TicketServiceProgress from "./TicketServiceProgress";

interface DigitalTicketProps {
  data: CustomerTicketResponse;
  isStale?: boolean;
}

const STATUS_ICONS = {
  WAITING: Clock3,
  CALLED: BellRing,
  IN_SERVICE: Scissors,
  COMPLETED: CheckCircle2,
  SKIPPED: SkipForward,
  CANCELLED: CircleX,
};

const DigitalTicket = ({ data, isStale = false }: DigitalTicketProps) => {
  const { ticket, business, queue, estimation } = data;

  const [failedLogo, setFailedLogo] = useState<string | null>(null);

  const config = TICKET_STATUS_CONFIG[ticket.status];

  const StatusIcon = STATUS_ICONS[ticket.status];

  const initials = business.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  const joinedDate = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: business.timezone,
  }).format(new Date(ticket.joinedAt));

  const isCancelled = ticket.status === "CANCELLED";

  const isWaiting = ticket.status === "WAITING";

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col items-center px-6 pb-6 pt-8 text-center">
        <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 text-xl font-bold text-emerald-700">
          {business.logoUrl && failedLogo !== business.logoUrl ? (
            <img
              src={business.logoUrl}
              alt={business.name}
              className="size-full object-contain"
              onError={() => setFailedLogo(business.logoUrl)}
            />
          ) : (
            initials
          )}
        </div>

        <h2 className="mt-4 text-xl font-bold text-gray-900">
          {business.name}
        </h2>

        <p className="mt-1 text-sm text-gray-500">{queue.name}</p>

        <div
          className={cn(
            "mt-7 flex size-12 items-center justify-center rounded-full",
            config.className,
          )}
        >
          <StatusIcon className="size-6" />
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
          {isStale ? "Last known ticket status" : config.title}
        </h1>

        <p className="mt-2 max-w-xs text-sm leading-relaxed text-gray-500">
          {isStale
            ? "Refresh your ticket to confirm your current status."
            : config.description}
        </p>
      </div>

      <div className="px-5">
        <div
          className={cn(
            "rounded-2xl px-5 py-8 text-center",
            isCancelled ? "bg-gray-100" : "bg-emerald-50",
          )}
        >
          <div className="flex items-center justify-center gap-2">
            <Ticket className="size-4 text-gray-500" />

            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              Your ticket number
            </p>
          </div>

          <p
            className={cn(
              "my-4 break-all text-5xl font-bold tracking-tight sm:text-6xl",
              isCancelled ? "text-gray-500" : "text-emerald-700",
            )}
          >
            {ticket.ticketCode}
          </p>

          <TicketStatusBadge status={ticket.status} />
        </div>
      </div>

      {isWaiting && (
        <div className="mt-5 px-5">
          <QueueEstimationCard
            estimation={estimation}
            timezone={business.timezone}
            isStale={isStale}
          />
        </div>
      )}

      {!isWaiting &&
        !isStale &&
        (ticket.status === "CALLED" ||
          ticket.status === "IN_SERVICE" ||
          ticket.status === "COMPLETED") && (
          <div className="mt-5 px-5">
            <TicketServiceProgress
              ticket={ticket}
              estimation={estimation}
              isStale={isStale}
            />
          </div>
        )}

      <div className="relative my-6 border-t border-dashed border-gray-200">
        <div className="absolute -left-3 -top-3 size-6 rounded-full border border-gray-200 bg-gray-50" />

        <div className="absolute -right-3 -top-3 size-6 rounded-full border border-gray-200 bg-gray-50" />
      </div>

      <div className="space-y-5 px-6 pb-7">
        <div className="flex items-center gap-3">
          <UserRound className="size-5 shrink-0 text-gray-400" />

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">Customer</p>

            <p className="break-words text-sm font-semibold text-gray-900">
              {ticket.customerName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Scissors className="size-5 shrink-0 text-gray-400" />

          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-500">Selected service</p>

            <p className="break-words text-sm font-semibold text-gray-900">
              {ticket.serviceName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock3 className="size-5 shrink-0 text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Estimated service duration</p>

            <p className="text-sm font-semibold text-gray-900">
              {ticket.estimatedServiceDuration} minutes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays className="size-5 shrink-0 text-gray-400" />

          <div>
            <p className="text-xs text-gray-500">Joined at</p>

            <p className="text-sm font-semibold text-gray-900">{joinedDate}</p>
          </div>
        </div>

        {business.address && (
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-gray-400" />

            <div className="min-w-0">
              <p className="text-xs text-gray-500">Business location</p>

              <p className="break-words text-sm font-semibold text-gray-900">
                {business.address}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DigitalTicket;
