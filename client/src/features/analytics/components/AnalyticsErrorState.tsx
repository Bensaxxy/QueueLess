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
      className={`flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white text-center   ${
        compact ? "min-h-48 p-5" : "min-h-80 p-8"
      }`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500  ">
        <Icon size={24} aria-hidden="true" />
      </div>

      <h3 className="text-base font-semibold text-gray-900 ">
        {details.title}
      </h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-500 ">
        {details.message}
      </p>

      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retryDisabled}
          className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50   "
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
