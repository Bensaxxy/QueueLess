import { useState } from "react";

import {
  Play,
  Pause,
  Square,
  Archive,
  ArchiveRestore,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import Modal from "../../../components/ui/Modal";

import Button from "../../../components/ui/Button";

import { getApiError } from "../../../lib/api-error";

import {
  useUpdateQueueStatus,
  useUpdateQueueArchive,
} from "../hooks/useQueueMutations";

import type { Queue, QueueAction, QueueStatus } from "../types/queue.types";

interface QueueActionModalProps {
  queue: Queue;
  action: QueueAction;
  onClose: () => void;
}

const ACTION_CONFIG = {
  open: {
    title: "Open queue?",
    description:
      "Customers will be able to join this queue when the customer joining feature is available.",
    label: "Open queue",
    success: "Queue opened successfully.",
    icon: Play,
    destructive: false,
  },

  pause: {
    title: "Pause queue?",
    description:
      "New customers will not be able to join. Existing customers can still be served.",
    label: "Pause queue",
    success: "Queue paused successfully.",
    icon: Pause,
    destructive: false,
  },

  close: {
    title: "Close queue?",
    description:
      "This queue will stop accepting and processing customer tickets until it is reopened.",
    label: "Close queue",
    success: "Queue closed successfully.",
    icon: Square,
    destructive: true,
  },

  archive: {
    title: "Archive queue?",
    description:
      "This queue will be removed from your active workspace. Its configuration and historical tickets will be preserved.",
    label: "Archive queue",
    success: "Queue archived successfully.",
    icon: Archive,
    destructive: true,
  },

  restore: {
    title: "Restore queue?",
    description:
      "This queue will return to your active workspace in the closed state.",
    label: "Restore queue",
    success: "Queue restored successfully.",
    icon: ArchiveRestore,
    destructive: false,
  },
};

const STATUS_MAP: Record<"open" | "pause" | "close", QueueStatus> = {
  open: "OPEN",
  pause: "PAUSED",
  close: "CLOSED",
};

export default function QueueActionModal({
  queue,
  action,
  onClose,
}: QueueActionModalProps) {
  const [error, setError] = useState("");

  const statusMutation = useUpdateQueueStatus();

  const archiveMutation = useUpdateQueueArchive();

  const config = ACTION_CONFIG[action];

  const Icon = config.icon;

  const isLoading = statusMutation.isPending || archiveMutation.isPending;

  const handleConfirm = async () => {
    setError("");

    try {
      if (action === "archive" || action === "restore") {
        await archiveMutation.mutateAsync({
          queueId: queue.id,
          isArchived: action === "archive",
        });
      } else {
        await statusMutation.mutateAsync({
          queueId: queue.id,
          status: STATUS_MAP[action],
        });
      }

      toast.success(config.success);

      onClose();
    } catch (requestError) {
      setError(getApiError(requestError).message);
    }
  };

  return (
    <Modal open title={config.title} onClose={onClose} isBusy={isLoading}>
      <div className="space-y-5 p-5 sm:p-6">
        <div
          className={
            config.destructive
              ? "flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600"
              : "flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
          }
        >
          <Icon className="size-6" />
        </div>

        <div className="space-y-2">
          <p className="break-words font-semibold text-gray-900">
            {queue.name}
          </p>

          <p className="text-sm leading-6 text-gray-500">
            {config.description}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle className="size-5 shrink-0" />

            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Cancel
          </Button>

          <Button
            variant={config.destructive ? "danger" : "primary"}
            isLoading={isLoading}
            loadingText="Please wait..."
            onClick={handleConfirm}
          >
            {config.label}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
