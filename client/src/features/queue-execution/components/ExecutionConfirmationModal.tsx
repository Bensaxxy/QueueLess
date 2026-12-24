import {
  CircleCheck,
  SkipForward,
  XCircle,
  RotateCcw,
  Info,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import Modal from "../../../components/ui/Modal";

import Button from "../../../components/ui/Button";

import TicketStatusBadge from "../../customer-tickets/components/TicketStatusBadge";

import { EXECUTION_CONFIRMATION_CONFIG } from "../constants/execution-confirmation.constants";

import type { ExecutionConfirmationRequest } from "../types/execution-confirmation.types";

interface ExecutionConfirmationModalProps {
  request: ExecutionConfirmationRequest | null;

  currentRevision: number;

  canExecute: boolean;

  isOnline: boolean;

  isBusy: boolean;

  onClose: () => void;

  onConfirm: () => void;
}

const ACTION_ICONS = {
  COMPLETE_SERVICE: CircleCheck,

  SKIP_CUSTOMER: SkipForward,

  CANCEL_TICKET: XCircle,

  REQUEUE_CUSTOMER: RotateCcw,
};

export default function ExecutionConfirmationModal({
  request,
  currentRevision,
  canExecute,
  isOnline,
  isBusy,
  onClose,
  onConfirm,
}: ExecutionConfirmationModalProps) {
  if (!request) {
    return null;
  }

  const { action, ticket, expectedRevision } = request;

  const config = EXECUTION_CONFIRMATION_CONFIG[action];

  const Icon = ACTION_ICONS[action];

  const hasRevisionChanged = expectedRevision !== currentRevision;

  const canConfirm = canExecute && isOnline && !isBusy && !hasRevisionChanged;

  let unavailableMessage: string | null = null;

  if (!isOnline) {
    unavailableMessage =
      "You are offline. Reconnect before confirming this operation.";
  } else if (hasRevisionChanged) {
    unavailableMessage =
      "The queue has changed since you opened this confirmation. Close this dialog and review the latest customer information.";
  } else if (!canExecute && !isBusy) {
    unavailableMessage =
      "This operation is currently unavailable. Refresh the queue before continuing.";
  }

  return (
    <Modal
      open={true}
      title={config.title}
      description={config.description}
      onClose={onClose}
      isBusy={isBusy}
      className="max-w-md"
    >
      <div className="space-y-5 p-5 sm:p-6">
        {/* Selected customer */}

        <div className="flex items-start gap-3 rounded-xl border border-gray-200 p-4">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
              config.destructive
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <Icon className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="break-all text-sm font-semibold text-emerald-600">
                {ticket.ticketCode}
              </span>

              <TicketStatusBadge status={ticket.status} />
            </div>

            <h3 className="mt-2 break-words font-semibold text-gray-900">
              {ticket.customerName}
            </h3>

            <p className="mt-1 break-words text-sm text-gray-500">
              {ticket.serviceName}
            </p>
          </div>
        </div>

        {/* Operation consequence */}

        <div
          className={`flex items-start gap-3 rounded-xl p-4 ${
            config.destructive
              ? "bg-red-50 text-red-700"
              : "bg-gray-50 text-gray-600"
          }`}
        >
          {config.destructive ? (
            <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          ) : (
            <Info className="mt-0.5 size-5 shrink-0" />
          )}

          <p className="text-sm leading-6">{config.consequence}</p>
        </div>

        {/* Stale confirmation warning */}

        {unavailableMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-700"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />

            <span>{unavailableMessage}</span>
          </div>
        )}
      </div>

      {/* Footer */}

      <footer className="flex flex-col-reverse gap-3 border-t border-gray-100 p-5 sm:flex-row sm:justify-end sm:p-6">
        <Button variant="outline" disabled={isBusy} onClick={onClose}>
          Go back
        </Button>

        <Button
          disabled={!canConfirm}
          onClick={onConfirm}
          className={
            config.destructive
              ? "bg-red-600 text-white hover:bg-red-700"
              : undefined
          }
        >
          {isBusy ? (
            <RefreshCw className="size-4 animate-spin" />
          ) : (
            <Icon className="size-4" />
          )}

          {isBusy ? config.pendingLabel : config.confirmLabel}
        </Button>
      </footer>
    </Modal>
  );
}
