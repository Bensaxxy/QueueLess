import {
  AlertCircle,
  ShieldAlert,
  WifiOff,
  Clock3,
  RefreshCw,
  LoaderCircle,
  SearchX,
} from "lucide-react";

import { getApiErrorDetails } from "../../lib/errors/api-error.utils";

interface ErrorStateProps {
  error: unknown;

  title?: string;

  description?: string;

  compact?: boolean;

  isRetrying?: boolean;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;

  className?: string;
}

export default function ErrorState({
  error,

  title,

  description,

  compact = false,

  isRetrying = false,

  remainingCooldownSeconds = 0,

  onRetry,

  className = "",
}: ErrorStateProps) {
  const details = getApiErrorDetails(error);

  const Icon =
    details.category === "authentication" ||
    details.category === "authorization"
      ? ShieldAlert
      : details.category === "offline" || details.category === "network"
        ? WifiOff
        : details.category === "rate-limit" || details.category === "timeout"
          ? Clock3
          : details.category === "not-found"
            ? SearchX
            : AlertCircle;

  const isCoolingDown = remainingCooldownSeconds > 0;

  const showRetry = Boolean(onRetry) && details.retryable;

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${
        compact ? "min-h-40 py-6" : "min-h-[350px] py-12"
      } ${className}`}
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10">
        <Icon
          size={30}
          aria-hidden="true"
          className="text-amber-600 dark:text-amber-400"
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          {title ?? details.title}
        </h3>

        <p className="max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {description ?? details.message}
        </p>
      </div>

      {isCoolingDown && (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          Try again in {remainingCooldownSeconds}s.
        </p>
      )}

      {showRetry && (
        <button
          type="button"
          disabled={isRetrying || isCoolingDown}
          onClick={onRetry}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRetrying ? (
            <LoaderCircle
              size={16}
              aria-hidden="true"
              className="motion-safe:animate-spin"
            />
          ) : (
            <RefreshCw size={16} aria-hidden="true" />
          )}

          {isRetrying ? "Retrying..." : "Try again"}
        </button>
      )}
    </div>
  );
}
