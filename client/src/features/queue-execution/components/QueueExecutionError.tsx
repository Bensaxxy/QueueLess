import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  SearchX,
  WifiOff,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Button from "../../../components/ui/Button";

import { getApiError } from "../../../lib/api-error";

import {
  getExecutionErrorStatus,
  isPermanentExecutionError,
} from "../utils/queue-execution.utils";

interface QueueExecutionErrorProps {
  error?: unknown;

  invalidQueueId?: boolean;

  isFetching?: boolean;

  isOnline?: boolean;

  onRetry?: () => void;
}

export default function QueueExecutionError({
  error,
  invalidQueueId = false,
  isFetching = false,
  isOnline = true,
  onRetry,
}: QueueExecutionErrorProps) {
  const navigate = useNavigate();

  const status = getExecutionErrorStatus(error);

  const isNotFound = invalidQueueId || status === 404;

  const isForbidden = status === 401 || status === 403;

  let title = "Unable to load queue";

  let description = error
    ? getApiError(error).message
    : "Something went wrong while loading the queue.";

  let Icon = AlertCircle;

  if (isNotFound) {
    title = "Queue not found";

    description =
      "This queue does not exist or is no longer available in your workspace.";

    Icon = SearchX;
  } else if (isForbidden) {
    title = "Access unavailable";

    description =
      "You do not have permission to access this queue. Return to your workspace and try again.";

    Icon = ShieldAlert;
  } else if (!isOnline) {
    title = "You are offline";

    description =
      "Connect to the internet to load your queue and customer information.";

    Icon = WifiOff;
  }

  const canRetry =
    !invalidQueueId && !isPermanentExecutionError(error) && Boolean(onRetry);

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/dashboard/queues")}
      >
        <ArrowLeft className="size-4" />
        Back to queues
      </Button>

      <section
        role="alert"
        className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center"
      >
        <div className="flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Icon className="size-8" />
        </div>

        <h2 className="mt-5 text-xl font-semibold text-gray-900">{title}</h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
          {description}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard/queues")}
          >
            <ArrowLeft className="size-4" />
            Back to queues
          </Button>

          {canRetry && (
            <Button disabled={isFetching || !isOnline} onClick={onRetry}>
              <RefreshCw
                className={isFetching ? "size-4 animate-spin" : "size-4"}
              />
              Try again
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
