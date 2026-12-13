import { useState } from "react";

import axios from "axios";

import { AlertTriangle, LogOut } from "lucide-react";

import { toast } from "sonner";

import Modal from "../../../components/ui/Modal";

import Button from "../../../components/ui/Button";

import { useCancelCustomerTicket } from "../hooks/useCancelCustomerTicket";

import type { StoredTicket } from "../types/customer-ticket.types";

interface CancelTicketModalProps {
  open: boolean;
  credential: StoredTicket;
  ticketCode: string;
  onClose: () => void;
}

const CancelTicketModal = ({
  open,
  credential,
  ticketCode,
  onClose,
}: CancelTicketModalProps) => {
  const [error, setError] = useState("");

  const cancelMutation = useCancelCustomerTicket();

  const handleClose = () => {
    if (cancelMutation.isPending) {
      return;
    }

    setError("");
    onClose();
  };

  const handleCancel = async () => {
    if (cancelMutation.isPending) {
      return;
    }

    setError("");

    try {
      await cancelMutation.mutateAsync(credential);

      toast.success("You have successfully left the queue.");

      onClose();
    } catch (requestError) {
      const message = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message
        : undefined;

      setError(
        message ||
          "Unable to confirm cancellation. Please refresh your ticket and try again.",
      );
    }
  };

  return (
    <Modal
      open={open}
      title="Leave queue?"
      description="Confirm that you no longer need this ticket."
      onClose={handleClose}
      isBusy={cancelMutation.isPending}
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              You will lose your place
            </p>

            <p className="mt-1 text-sm leading-relaxed text-amber-800">
              Ticket <span className="font-bold">{ticketCode}</span> will be
              permanently cancelled. You will need a new ticket to join again.
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            variant="outline"
            className="flex-1"
            disabled={cancelMutation.isPending}
            onClick={handleClose}
          >
            Stay in queue
          </Button>

          <Button
            variant="danger"
            className="flex-1"
            isLoading={cancelMutation.isPending}
            loadingText="Leaving..."
            onClick={handleCancel}
          >
            <LogOut className="size-4" />
            Leave queue
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CancelTicketModal;
