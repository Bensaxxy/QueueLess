import type { ReactNode } from "react";

import { AlertCircle, WifiOff, type LucideIcon } from "lucide-react";

import LoadingState from "./LoadingState";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

import { shouldSuppressCachedData } from "../../lib/errors/api-error.utils";

interface DataStateProps<T> {
  data: T | undefined;

  error?: unknown;

  isPending: boolean;

  isFetching?: boolean;

  isError?: boolean;

  isPaused?: boolean;

  isEmpty?: boolean;

  compact?: boolean;

  loadingTitle?: string;

  emptyTitle?: string;

  emptyDescription?: string;

  emptyIcon?: LucideIcon;

  emptyAction?: ReactNode;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;

  children: (data: T) => ReactNode;
}

export default function DataState<T>({
  data,

  error,

  isPending,

  isFetching = false,

  isError = false,

  isPaused = false,

  isEmpty = false,

  compact = false,

  loadingTitle,

  emptyTitle = "No records found",

  emptyDescription,

  emptyIcon,

  emptyAction,

  remainingCooldownSeconds = 0,

  onRetry,

  children,
}: DataStateProps<T>) {
  const hasData = data !== undefined;

  const suppressData = shouldSuppressCachedData(error);

  if (suppressData) {
    return <ErrorState error={error} compact={compact} />;
  }

  if (!hasData && isPaused) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Waiting for a connection"
        description="Information will load when your connection becomes available."
        compact={compact}
      />
    );
  }

  if (!hasData && isError) {
    return (
      <ErrorState
        error={error}
        compact={compact}
        isRetrying={isFetching}
        remainingCooldownSeconds={remainingCooldownSeconds}
        onRetry={onRetry}
      />
    );
  }

  if (!hasData && isPending) {
    return <LoadingState title={loadingTitle} compact={compact} />;
  }

  if (!hasData) {
    return <EmptyState title="Information unavailable" compact={compact} />;
  }

  return (
    <div className="space-y-3">
      {(isError || isPaused) && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
        >
          <div className="flex flex-1 items-start gap-2">
            <AlertCircle
              size={17}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />

            <p>
              {isPaused
                ? "Connection unavailable. Previously loaded information is displayed."
                : "Unable to refresh. Previously loaded information is displayed."}
            </p>
          </div>

          {onRetry && !isPaused && remainingCooldownSeconds === 0 && (
            <button
              type="button"
              disabled={isFetching}
              onClick={onRetry}
              className="font-semibold disabled:opacity-50"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {isEmpty ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          icon={emptyIcon}
          action={emptyAction}
          compact={compact}
        />
      ) : (
        children(data)
      )}
    </div>
  );
}
