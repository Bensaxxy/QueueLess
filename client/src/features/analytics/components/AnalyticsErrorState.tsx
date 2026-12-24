import {
  AlertCircle,
  Clock3,
  LockKeyhole,
  RefreshCw,
  ServerCrash,
  WifiOff,
} from "lucide-react";

import { getAnalyticsErrorDetails } from "../utils/analytics-error.utils";

interface AnalyticsErrorStateProps {
  error: unknown;

  compact?: boolean;

  isRetrying?: boolean;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

export default function AnalyticsErrorState({
  error,
  compact = false,
  isRetrying = false,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsErrorStateProps) {
  const details = getAnalyticsErrorDetails(error);

  const Icon =
    details.category === "offline" || details.category === "network"
      ? WifiOff
      : details.category === "authentication" ||
          details.category === "authorization"
        ? LockKeyhole
        : details.category === "timeout" || details.category === "rate-limit"
          ? Clock3
          : details.category === "server"
            ? ServerCrash
            : AlertCircle;

  const canRetry =
    Boolean(onRetry) &&
    (details.retryable || details.category === "rate-limit");

  const retryDisabled =
    isRetrying ||
    remainingCooldownSeconds > 0 ||
    details.category === "offline";

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white text-center dark:border-slate-800 dark:bg-slate-900 ${
        compact ? "min-h-48 p-5" : "min-h-80 p-8"
      }`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon size={24} aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
        {details.title}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {details.message}
      </p>

      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retryDisabled}
          className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={isRetrying ? "animate-spin" : ""}
          />

          {isRetrying
            ? "Retrying..."
            : remainingCooldownSeconds > 0
              ? `Try again in ${remainingCooldownSeconds}s`
              : "Try again"}
        </button>
      )}
    </div>
  );
}
