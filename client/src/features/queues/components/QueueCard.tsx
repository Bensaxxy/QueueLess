import { useNavigate } from "react-router-dom";

import {
  ListOrdered,
  Pencil,
  Play,
  Pause,
  Square,
  Archive,
  ArchiveRestore,
  Layers3,
  QrCode,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import QueueStatusBadge from "./QueueStatusBadge";

import QueueCapacity from "./QueueCapacity";

import type { Queue, QueueAction } from "../types/queue.types";

interface QueueCardProps {
  queue: Queue;

  onEdit: (queue: Queue) => void;

  onShare: (queue: Queue) => void;

  onAction: (queue: Queue, action: QueueAction) => void;
}

export default function QueueCard({
  queue,
  onEdit,
  onShare,
  onAction,
}: QueueCardProps) {
  const navigate = useNavigate();

  const hasActiveServices = queue.services.some((service) => service.isActive);

  const canClose = queue.activeTicketCount === 0;

  const handleManageQueue = () => {
    navigate(`/dashboard/queues/${queue.id}/manage`);
  };

  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <ListOrdered className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-gray-900">
            {queue.name}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            Ticket prefix: {queue.ticketPrefix}
          </p>
        </div>

        <QueueStatusBadge status={queue.status} isActive={queue.isActive} />
      </div>

      <p className="mt-4 line-clamp-2 min-h-10 break-words text-sm leading-5 text-gray-500">
        {queue.description || "No description provided."}
      </p>

      <div className="mt-5">
        <QueueCapacity
          activeTicketCount={queue.activeTicketCount}
          maxCapacity={queue.maxCapacity}
        />
      </div>

      <div className="mt-5 flex-1 space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <Layers3 className="size-4" />
          Assigned services
          <span className="text-xs text-gray-400">
            ({queue.services.length})
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {queue.services.map((service) => (
            <span
              key={service.id}
              className={
                service.isActive
                  ? "max-w-full break-words rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs text-gray-700"
                  : "max-w-full break-words rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700"
              }
            >
              {service.name}

              {!service.isActive && " · Inactive"}
            </span>
          ))}

          {queue.services.length === 0 && (
            <p className="text-xs text-gray-500">No assigned services.</p>
          )}
        </div>

        {queue.isActive && !hasActiveServices && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
            <AlertCircle className="size-4 shrink-0" />

            <p>Assign an active service before accepting customers.</p>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
        {!queue.isActive ? (
          <>
            <Button
              variant="outline"
              fullWidth
              onClick={() => onAction(queue, "restore")}
            >
              <ArchiveRestore className="size-4" />
              Restore queue
            </Button>

            <Button variant="secondary" fullWidth onClick={handleManageQueue}>
              View customer history
              <ArrowUpRight className="size-4" />
            </Button>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => onEdit(queue)}>
                <Pencil className="size-4" />
                Edit
              </Button>

              {queue.status === "CLOSED" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAction(queue, "archive")}
                >
                  <Archive className="size-4" />
                  Archive
                </Button>
              )}

              <Button variant="ghost" size="sm" onClick={() => onShare(queue)}>
                <QrCode className="size-4" />
                QR code
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {queue.status === "OPEN" ? (
                <Button
                  className="flex-1"
                  variant="outline"
                  onClick={() => onAction(queue, "pause")}
                >
                  <Pause className="size-4" />
                  Pause
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  disabled={!hasActiveServices}
                  onClick={() => onAction(queue, "open")}
                >
                  <Play className="size-4" />

                  {queue.status === "PAUSED" ? "Resume" : "Open queue"}
                </Button>
              )}

              {queue.status !== "CLOSED" && (
                <Button
                  variant="outline"
                  disabled={!canClose}
                  title={
                    !canClose
                      ? "Complete or cancel outstanding tickets first."
                      : "Close queue"
                  }
                  onClick={() => onAction(queue, "close")}
                >
                  <Square className="size-4" />
                  Close
                </Button>
              )}
            </div>

            <Button variant="secondary" fullWidth onClick={handleManageQueue}>
              {queue.status === "CLOSED"
                ? "View customers"
                : "Manage customers"}

              <ArrowUpRight className="size-4" />
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
