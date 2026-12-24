import { AlertCircle, LoaderCircle } from "lucide-react";

import { useBusiness } from "../../features/business/hooks/useBusiness";

import { useResourceRouteFilters } from "../../hooks/useResourceRouteFilters";

import AnalyticsWorkspace from "../../features/analytics/components/AnalyticsWorkspace";

export default function AnalyticsPage() {
  const businessQuery = useBusiness();

  const routeFilters = useResourceRouteFilters();

  const business = businessQuery.data;

  if (routeFilters.hasInvalidResourceFilters) {
    return (
      <div
        role="alert"
        className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <AlertCircle size={30} aria-hidden="true" className="text-primary-500" />

        <h1 className="font-semibold text-gray-900 ">
          Invalid analytics filters
        </h1>

        <p className="max-w-sm text-sm text-gray-500 ">
          This link contains an invalid queue or service filter.
        </p>

        <button
          type="button"
          onClick={routeFilters.clearRouteFilters}
          className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Reset filters
        </button>
      </div>
    );
  }

  if (businessQuery.isPending) {
    return (
      <div
        role="status"
        className="flex min-h-[400px] flex-col items-center justify-center gap-3"
      >
        <LoaderCircle
          size={28}
          aria-hidden="true"
          className="text-primary-600 motion-safe:animate-spin"
        />

        <p className="text-sm text-gray-500">Loading analytics...</p>
      </div>
    );
  }

  if (businessQuery.isError || !business) {
    return (
      <div
        role="alert"
        className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <AlertCircle size={30} aria-hidden="true" className="text-red-500" />

        <h1 className="font-semibold text-gray-900 ">
          Unable to load your business
        </h1>

        <button
          type="button"
          disabled={businessQuery.isFetching}
          onClick={() => {
            void businessQuery.refetch();
          }}
          className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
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
      initialQueueId={routeFilters.filters.queueId}
      initialServiceId={routeFilters.filters.serviceId}
    />
  );
}
