import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  useBusiness,
} from "../../business/hooks/useBusiness";

import DashboardReportingWorkspace from "../components/DashboardReportingWorkspace";

import DashboardReportingSkeleton from "../components/DashboardReportingSkeleton";

export default function DashboardPage() {
  const businessQuery = useBusiness();

  const business = businessQuery.data;

  if (businessQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <div className="space-y-3">
          <div className="h-8 w-48 rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800" />

          <div className="h-4 w-72 max-w-full rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800" />
        </div>

        <DashboardReportingSkeleton />
      </div>
    );
  }

  if (
    businessQuery.isError ||
    !business
  ) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-4 text-center">
        <div className="rounded-xl bg-red-50 p-4 text-red-600 dark:bg-red-500/10 dark:text-red-400">
          <AlertCircle
            size={28}
            aria-hidden="true"
          />
        </div>

        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to load your business
        </h1>

        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Your business information could not
          be retrieved. Please try again.
        </p>

        <button
          type="button"
          disabled={
            businessQuery.isFetching
          }
          onClick={() => {
            void businessQuery.refetch();
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            aria-hidden="true"
            className={
              businessQuery.isFetching
                ? "motion-safe:animate-spin"
                : ""
            }
          />

          Try again
        </button>
      </div>
    );
  }

  return (
    <DashboardReportingWorkspace
      key={`${business.id}:${business.timezone ?? ""}`}
      business={{
        id: business.id,
        name: business.name,
        timezone: business.timezone,
      }}
    />
  );
}
