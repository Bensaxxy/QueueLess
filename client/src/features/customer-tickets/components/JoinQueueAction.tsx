import { useState } from "react";

import { Link } from "react-router-dom";

import { ArrowRight, Ticket, AlertCircle } from "lucide-react";

import Button from "../../../components/ui/Button";

import Modal from "../../../components/ui/Modal";

import JoinQueueForm from "./JoinQueueForm";

import {
  getLatestQueueTicket,
  getPendingJoinRequest,
} from "../utils/ticket-storage";

import type { CustomerServiceOption } from "../types/customer-ticket.types";

interface JoinQueueActionProps {
  businessSlug: string;
  queueSlug: string;
  selectedService: CustomerServiceOption | null;
  services: CustomerServiceOption[];
  canJoin: boolean;
}

const JoinQueueAction = ({
  businessSlug,
  queueSlug,
  selectedService,
  services,
  canJoin,
}: JoinQueueActionProps) => {
  const [open, setOpen] = useState(false);

  const [busy, setBusy] = useState(false);

  const [formService, setFormService] = useState<CustomerServiceOption | null>(
    null,
  );

  const [pending, setPending] = useState(() =>
    getPendingJoinRequest(businessSlug, queueSlug),
  );

  const existingTicket = getLatestQueueTicket(businessSlug, queueSlug);

  const pendingService = pending
    ? (services.find((service) => service.id === pending.payload.serviceId) ?? {
        id: pending.payload.serviceId,
        name: "Previously selected service",
        estimatedDuration: 0,
      })
    : null;

  const handleOpen = () => {
    const service = pendingService ?? selectedService;

    if (!service) {
      return;
    }

    setFormService(service);
    setOpen(true);
  };

  const handleClose = () => {
    if (busy) {
      return;
    }

    setPending(getPendingJoinRequest(businessSlug, queueSlug));

    setOpen(false);
    setFormService(null);
  };

  return (
    <div className="space-y-3">
      {existingTicket && (
        <Link
          to={`/ticket/${existingTicket.ticketId}`}
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 transition-colors hover:bg-emerald-100"
        >
          <Ticket className="size-5 shrink-0 text-emerald-600" />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-800">
              View your saved ticket
            </p>

            <p className="mt-0.5 text-xs text-emerald-700">
              Ticket {existingTicket.ticketCode}
            </p>
          </div>

          <ArrowRight className="size-4 text-emerald-600" />
        </Link>
      )}

      {pending && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          An earlier joining request is unresolved. Retry it to recover your
          ticket.
        </div>
      )}

      <Button
        type="button"
        variant="primary"
        fullWidth
        size="lg"
        disabled={!pending && (!canJoin || !selectedService)}
        onClick={handleOpen}
        className="shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
      >
        {pending ? "Recover pending ticket" : "Join queue"}

        <ArrowRight className="size-4" />
      </Button>

      <Modal
        open={open}
        title="Join the queue"
        description="Enter your details to receive a digital ticket."
        onClose={handleClose}
        isBusy={busy}
      >
        {formService && (
          <JoinQueueForm
            businessSlug={businessSlug}
            queueSlug={queueSlug}
            service={formService}
            onClose={handleClose}
            onBusyChange={setBusy}
          />
        )}
      </Modal>
    </div>
  );
};

export default JoinQueueAction;
