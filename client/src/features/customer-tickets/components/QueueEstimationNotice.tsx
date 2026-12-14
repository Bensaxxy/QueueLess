
import {
  AlertCircle,
  Clock3,
  Info,
  PauseCircle,
  RefreshCw,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import {
  getEstimationNotice,
} from "../utils/queue-estimation";

import type {
  QueueEstimationReason,
} from "../types/customer-ticket.types";

interface QueueEstimationNoticeProps {
  reason: QueueEstimationReason;
}

const VARIANT_CLASSES = {
  warning:
    "border-amber-100 bg-amber-50 text-amber-800",

  info:
    "border-blue-100 bg-blue-50 text-blue-800",

  neutral:
    "border-gray-200 bg-gray-50 text-gray-700",
};

const QueueEstimationNotice = ({
  reason,
}: QueueEstimationNoticeProps) => {
  const notice = getEstimationNotice(reason);

  if (!notice) {
    return null;
  }

  const NoticeIcon =
    reason === "QUEUE_PAUSED"
      ? PauseCircle
      : reason === "SERVICE_OVERRUN"
        ? Clock3
        : reason === "INCONSISTENT_QUEUE" ||
            reason === "TICKET_NOT_IN_QUEUE"
          ? RefreshCw
          : notice.variant === "warning"
            ? AlertCircle
            : Info;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4",
        VARIANT_CLASSES[notice.variant]
      )}
    >
      <NoticeIcon className="mt-0.5 size-5 shrink-0" />

      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {notice.title}
        </p>

        <p className="mt-1 text-xs leading-relaxed opacity-90">
          {notice.description}
        </p>
      </div>
    </div>
  );
};

export default QueueEstimationNotice;
