import {
  AlertTriangle,
  Archive,
  CirclePause,
  CircleStop,
  WifiOff,
  RefreshCw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type { QueueExecutionOverview } from "../types/queue-execution.types";

interface QueueExecutionNoticeProps {
  overview: QueueExecutionOverview;

  isOnline: boolean;

  isStale: boolean;

  hasRefreshError: boolean;
}

interface NoticeConfig {
  title: string;

  description: string;

  icon: LucideIcon;

  variant: "warning" | "danger" | "neutral";
}

const NOTICE_STYLES = {
  warning: "border-amber-200 bg-amber-50 text-amber-800",

  danger: "border-red-200 bg-red-50 text-red-800",

  neutral: "border-gray-200 bg-gray-50 text-gray-700",
} as const;

export default function QueueExecutionNotice({
  overview,
  isOnline,
  isStale,
  hasRefreshError,
}: QueueExecutionNoticeProps) {
  const { queue, permissions } = overview;

  const notices: NoticeConfig[] = [];

  if (!isOnline) {
    notices.push({
      title: "You are offline",

      description:
        "You are viewing the last available queue information. Customer management actions are unavailable until your connection is restored.",

      icon: WifiOff,

      variant: "warning",
    });
  } else if (isStale || hasRefreshError) {
    notices.push({
      title: "Queue updates are delayed",

      description:
        "The latest queue information could not be confirmed. Refresh the queue before performing customer management actions.",

      icon: RefreshCw,

      variant: "warning",
    });
  }

  if (!permissions.hasConsistentState) {
    notices.push({
      title: "Queue consistency issue",

      description:
        "The queue contains inconsistent customer information. Execution actions are temporarily unavailable. Refresh the queue or contact support if the issue persists.",

      icon: AlertTriangle,

      variant: "danger",
    });
  }

  if (!queue.isActive) {
    notices.push({
      title: "This queue is archived",

      description:
        "You can review previous customer records, but this queue cannot accept or process customers.",

      icon: Archive,

      variant: "neutral",
    });
  } else if (queue.status === "CLOSED") {
    notices.push({
      title: "This queue is closed",

      description:
        "Customer records remain available. Open the queue from your queues page to begin accepting customers.",

      icon: CircleStop,

      variant: "neutral",
    });
  } else if (queue.status === "PAUSED") {
    notices.push({
      title: "This queue is paused",

      description:
        "New customers cannot join at the moment. You can continue processing customers who are already in the queue.",

      icon: CirclePause,

      variant: "warning",
    });
  }

  if (notices.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {notices.map((notice) => {
        const Icon = notice.icon;

        return (
          <div
            key={notice.title}
            role={notice.variant === "danger" ? "alert" : "status"}
            className={`flex items-start gap-3 rounded-xl border p-4 ${NOTICE_STYLES[notice.variant]}`}
          >
            <Icon className="mt-0.5 size-5 shrink-0" />

            <div className="min-w-0">
              <h3 className="text-sm font-semibold">{notice.title}</h3>

              <p className="mt-1 text-sm leading-6 opacity-90">
                {notice.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
