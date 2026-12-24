import { WifiOff, Clock3 } from "lucide-react";

interface AnalyticsConnectionBannerProps {
  isOffline: boolean;

  isRateLimited: boolean;

  remainingCooldownSeconds: number;

  hasCachedReports: boolean;
}

export default function AnalyticsConnectionBanner({
  isOffline,
  isRateLimited,
  remainingCooldownSeconds,
  hasCachedReports,
}: AnalyticsConnectionBannerProps) {
  if (!isOffline && !isRateLimited) {
    return null;
  }

  const Icon = isOffline ? WifiOff : Clock3;

  const title = isOffline
    ? "You're offline"
    : "Analytics updates temporarily paused";

  const message = isOffline
    ? hasCachedReports
      ? "Previously loaded reports remain available. New updates require an internet connection."
      : "Connect to the internet to load your analytics reports."
    : hasCachedReports
      ? "Previously loaded reports remain available while the request cooldown is active."
      : "Reports will be available to request after the cooldown ends.";

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300 sm:flex-row sm:items-center"
    >
      <Icon size={20} aria-hidden="true" className="shrink-0" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>

        <p className="mt-1 text-xs leading-relaxed">{message}</p>
      </div>

      {!isOffline && isRateLimited && (
        <span
          aria-live="off"
          className="shrink-0 text-sm font-semibold tabular-nums"
        >
          {remainingCooldownSeconds}s remaining
        </span>
      )}
    </div>
  );
}
