import { Building2, RefreshCw } from "lucide-react";

import { useBusiness } from "../../features/business/hooks/useBusiness";

import AnalyticsWorkspace from "../../features/analytics/components/AnalyticsWorkspace";

import AnalyticsSkeleton from "../../features/analytics/components/AnalyticsSkeleton";

export default function AnalyticsPage() {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  if (businessQuery.isPending) {
    return <AnalyticsSkeleton variant="page" />;
  }

  if (!business) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Building2 size={26} aria-hidden="true" />
        </div>

        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
          Business information unavailable
        </h1>

        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          We could not retrieve your business information. Please try again to
          access your analytics.
        </p>

        <button
          type="button"
          disabled={businessQuery.isFetching}
          onClick={() => {
            void businessQuery.refetch();
          }}
          className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={businessQuery.isFetching ? "animate-spin" : ""}
          />
          Try again
        </button>
      </div>
    );
  }

  return (
    <AnalyticsWorkspace
      key={business.id}
      business={{
        id: business.id,
        timezone: business.timezone,
      }}
    />
  );
}
