import { AlertCircle, LoaderCircle } from "lucide-react";

import { useBusiness } from "../../features/business/hooks/useBusiness";

import AnalyticsWorkspace from "../../features/analytics/components/AnalyticsWorkspace";

export default function AnalyticsPage() {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  if (businessQuery.isPending) {
    return (
      <div
        role="status"
        className="flex min-h-[400px] flex-col items-center justify-center gap-3"
      >
        <LoaderCircle
          size={28}
          aria-hidden="true"
          className="text-blue-600 motion-safe:animate-spin"
        />

        <p className="text-sm text-slate-500">Loading analytics...</p>
      </div>
    );
  }

  if (businessQuery.isError || !business) {
    return (
      <div
        role="alert"
        className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <AlertCircle size={30} className="text-red-500" aria-hidden="true" />

        <h1 className="font-semibold text-slate-900 dark:text-white">
          Unable to load your business
        </h1>

        <button
          type="button"
          disabled={businessQuery.isFetching}
          onClick={() => {
            void businessQuery.refetch();
          }}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <AnalyticsWorkspace
      key={`${business.id}:${business.timezone ?? ""}`}
      business={{
        id: business.id,

        timezone: business.timezone,
      }}
    />
  );
}
