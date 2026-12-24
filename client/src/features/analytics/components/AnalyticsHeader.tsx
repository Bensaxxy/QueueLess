import { ChartNoAxesCombined, RefreshCw } from "lucide-react";

interface AnalyticsHeaderProps {
  isRefreshing: boolean;
  isFetching: boolean;
  canRefresh: boolean;
  remainingCooldownSeconds: number;
  onRefresh: () => void;
}

export default function AnalyticsHeader({
  isRefreshing,
  isFetching,
  canRefresh,
  remainingCooldownSeconds,
  onRefresh,
}: AnalyticsHeaderProps) {
  const isBusy = isRefreshing || isFetching;

  const refreshLabel = isRefreshing
    ? "Refreshing..."
    : isFetching
      ? "Updating..."
      : remainingCooldownSeconds > 0
        ? `Refresh in ${remainingCooldownSeconds}s`
        : "Refresh";

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600  ">
          <ChartNoAxesCombined size={22} aria-hidden="true" />
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 ">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-gray-500 ">
            Monitor and understand your business performance.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={!canRefresh || isBusy}
        aria-busy={isBusy}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto    "
      >
        <RefreshCw
          size={16}
          aria-hidden="true"
          className={isBusy ? "animate-spin" : ""}
        />

        {refreshLabel}
      </button>
    </header>
  );
}
