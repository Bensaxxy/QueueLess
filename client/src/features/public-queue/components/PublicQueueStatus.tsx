import {
  CircleCheck,
  CirclePause,
  CircleStop,
  Users,
  AlertCircle,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import type { PublicQueueAvailability } from "../types/public-queue.types";

const AVAILABILITY_CONFIG = {
  AVAILABLE: {
    title: "Accepting customers",

    description: "This queue is open and has available spaces.",

    icon: CircleCheck,

    className: "border-emerald-100 bg-emerald-50 text-emerald-700",
  },

  PAUSED: {
    title: "Queue temporarily paused",

    description:
      "The business has temporarily stopped accepting new customers. Please check again shortly.",

    icon: CirclePause,

    className: "border-amber-100 bg-amber-50 text-amber-700",
  },

  CLOSED: {
    title: "Queue closed",

    description:
      "This queue is currently closed. Please check again when the business reopens it.",

    icon: CircleStop,

    className: "border-gray-200 bg-gray-50 text-gray-600",
  },

  FULL: {
    title: "Queue is full",

    description:
      "All available spaces are currently occupied. Please check again when a space becomes available.",

    icon: Users,

    className: "border-amber-100 bg-amber-50 text-amber-700",
  },

  NO_SERVICES: {
    title: "Services unavailable",

    description: "There are currently no available services for this queue.",

    icon: AlertCircle,

    className: "border-gray-200 bg-gray-50 text-gray-600",
  },
};

interface PublicQueueStatusProps {
  availability: PublicQueueAvailability;
}

export default function PublicQueueStatus({
  availability,
}: PublicQueueStatusProps) {
  const config = AVAILABILITY_CONFIG[availability];

  const Icon = config.icon;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4",

        config.className,
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" />

      <div>
        <p className="text-sm font-semibold">{config.title}</p>

        <p className="mt-1 text-xs leading-5">{config.description}</p>
      </div>
    </div>
  );
}
