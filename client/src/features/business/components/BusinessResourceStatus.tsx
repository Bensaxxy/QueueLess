import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  WifiOff,
  ShieldAlert,
} from "lucide-react";

import type {
  useBusinessResources,
} from "../hooks/useBusinessResources";

interface BusinessResourceStatusProps {
  resources: ReturnType<
    typeof useBusinessResources
  >;
}

export default function BusinessResourceStatus({
  resources,
}: BusinessResourceStatusProps) {
  if (resources.isAccessDenied) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400"
      >
        <ShieldAlert
          size={18}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />

        <p>
          You do not have access to the
          business resource catalogue.
        </p>
      </div>
    );
  }

  if (resources.isPaused) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
      >
        <WifiOff
          size={18}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />

        <p>
          {resources.hasCachedResources
            ? "Connection unavailable. Previously loaded resource options are being displayed."
            : "Waiting for an internet connection to load resource options."}
        </p>
      </div>
    );
  }

  if (resources.isLoading) {
    return (
      <div
        role="status"
        className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <LoaderCircle
          size={15}
          aria-hidden="true"
          className="motion-safe:animate-spin"
        />

        Loading queues and services...
      </div>
    );
  }

  if (resources.isError) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
      >
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p>
            {resources.isRateLimited
              ? "Resource updates are temporarily limited."
              : resources.hasCachedResources
                ? "Resource options could not be updated. Previously loaded options are being displayed."
                : "Queue and service filters could not be loaded."}
          </p>
        </div>

        {resources.canRetry && (
          <button
            type="button"
            onClick={() => {
              void resources.refetch({
                cancelRefetch: false,
              });
            }}
            className="inline-flex items-center gap-2 font-semibold"
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
            />

            Retry
          </button>
        )}
      </div>
    );
  }

  return null;
}