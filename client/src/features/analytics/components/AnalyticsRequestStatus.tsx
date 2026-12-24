import {
  CheckCircle2,
  RefreshCw,
  WifiOff,
  Clock3,
  AlertCircle,
} from "lucide-react";

interface AnalyticsRequestStatusProps {
  isOffline: boolean;

  isFetching: boolean;

  fetchingCount: number;

  failedCount: number;

  cachedReportCount: number;

  isRateLimited: boolean;

  remainingCooldownSeconds: number;
}

export default function AnalyticsRequestStatus({
  isOffline,
  isFetching,
  fetchingCount,
  failedCount,
  cachedReportCount,
  isRateLimited,
  remainingCooldownSeconds,
}: AnalyticsRequestStatusProps) {
  let Icon = CheckCircle2;

  let message = "Reports loaded";

  let className = "text-emerald-600 ";

  if (isOffline) {
    Icon = WifiOff;

    message = "Offline";

    className = "text-gray-500 ";
  } else if (isRateLimited) {
    Icon = Clock3;

    message = `Updates paused Ã‚Â· ${remainingCooldownSeconds}s`;

    className = "text-amber-600 ";
  } else if (isFetching) {
    Icon = RefreshCw;

    message = `Updating ${fetchingCount} ${
      fetchingCount === 1 ? "report" : "reports"
    }`;

    className = "text-primary-600 ";
  } else if (failedCount > 0) {
    Icon = AlertCircle;

    message = `${failedCount} ${
      failedCount === 1 ? "report needs" : "reports need"
    } attention`;

    className = "text-amber-600 ";
  } else if (cachedReportCount === 0) {
    Icon = Clock3;

    message = "Preparing reports";

    className = "text-gray-500 ";
  }

  return (
    <div
      role="status"
      className={`inline-flex min-w-0 items-center gap-2 text-xs font-medium ${className}`}
    >
      <Icon
        size={15}
        aria-hidden="true"
        className={
          isFetching && !isOffline && !isRateLimited
            ? "motion-safe:animate-spin"
            : ""
        }
      />

      <span>{message}</span>
    </div>
  );
}
