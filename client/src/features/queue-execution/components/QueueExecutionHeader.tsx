import { ArrowLeft, ListOrdered, RefreshCw, WifiOff } from "lucide-react";

import { useNavigate } from "react-router-dom";

import Button from "../../../components/ui/Button";

import QueueStatusBadge from "../../queues/components/QueueStatusBadge";

import type { ExecutionQueue } from "../types/queue-execution.types";

interface QueueExecutionHeaderProps {
  queue: ExecutionQueue;

  isFetching: boolean;

  isOnline: boolean;

  isStale: boolean;

  dataUpdatedAt: number;

  now: number;

  onRefresh: () => void;
}

const formatLastUpdated = (dataUpdatedAt: number, now: number): string => {
  if (!dataUpdatedAt) {
    return "Not updated yet";
  }

  const seconds = Math.max(0, Math.floor((now - dataUpdatedAt) / 1000));

  if (seconds < 10) {
    return "Updated just now";
  }

  if (seconds < 60) {
    return `Updated ${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);

  return `Updated ${minutes}m ago`;
};

export default function QueueExecutionHeader({
  queue,
  isFetching,
  isOnline,
  isStale,
  dataUpdatedAt,
  now,
  onRefresh,
}: QueueExecutionHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/dashboard/queues")}
        className="-ml-2"
      >
        <ArrowLeft className="size-4" />
        Back to queues
      </Button>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ListOrdered className="size-7" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="break-words text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                {queue.name}
              </h1>

              <QueueStatusBadge
                status={queue.status}
                isActive={queue.isActive}
              />
            </div>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Manage customers and monitor queue activity.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          disabled={isFetching || !isOnline}
          onClick={onRefresh}
          className="self-start lg:self-center"
        >
          <RefreshCw
            className={isFetching ? "size-4 animate-spin" : "size-4"}
          />
          Refresh
        </Button>
      </div>

      <div
        className="flex flex-wrap items-center gap-x-4 gap-y-2"
        role="status"
      >
        {!isOnline ? (
          <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
            <WifiOff className="size-4" />
            Offline
          </div>
        ) : isStale ? (
          <div className="flex items-center gap-2 text-xs font-medium text-amber-600">
            <span className="size-2 rounded-full bg-amber-500" />
            Updates delayed
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />

              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Live updates
          </div>
        )}

        <span className="text-xs text-gray-400">
          {formatLastUpdated(dataUpdatedAt, now)}
        </span>
      </div>
    </header>
  );
}
