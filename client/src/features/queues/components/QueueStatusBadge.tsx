import { CirclePlay, CirclePause, CircleStop, Archive } from "lucide-react";

import { cn } from "../../../lib/utils";

import type { QueueStatus } from "../types/queue.types";

interface QueueStatusBadgeProps {
  status: QueueStatus;
  isActive?: boolean;
  className?: string;
}

const STATUS_CONFIG = {
  OPEN: {
    label: "Open",
    icon: CirclePlay,
    className: "bg-emerald-50 text-emerald-700",
  },

  PAUSED: {
    label: "Paused",
    icon: CirclePause,
    className: "bg-amber-50 text-amber-700",
  },

  CLOSED: {
    label: "Closed",
    icon: CircleStop,
    className: "bg-gray-100 text-gray-600",
  },
};

export default function QueueStatusBadge({
  status,
  isActive = true,
  className,
}: QueueStatusBadgeProps) {
  const config = isActive
    ? STATUS_CONFIG[status]
    : {
        label: "Archived",
        icon: Archive,
        className: "bg-gray-100 text-gray-600",
      };

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5",
        "rounded-full px-2.5 py-1",
        "text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon className="size-3.5" />

      {config.label}
    </span>
  );
}
