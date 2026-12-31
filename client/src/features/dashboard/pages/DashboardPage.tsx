import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  useBusiness,
} from "../../business/hooks/useBusiness";
import { useTeamContext } from "../../team/hooks/useTeamManagement";
import { useBusinessResources } from "../../business/hooks/useBusinessResources";
import { Link } from "react-router-dom";
import { buildQueueManagementRoute } from "../../../routes/route.utils";

import DashboardReportingWorkspace from "../components/DashboardReportingWorkspace";

import DashboardReportingSkeleton from "../components/DashboardReportingSkeleton";

export default function DashboardPage() {
  const businessQuery = useBusiness();
  const teamContext = useTeamContext();

  const business = businessQuery.data;
  const hasAnalyticsAccess = teamContext.data?.permissions.includes("analytics.read") ?? false;
  const resources = useBusinessResources(business?.id, { enabled: Boolean(business?.id && teamContext.data && !hasAnalyticsAccess) });

  if (businessQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <div className="space-y-3">
          <div className="h-8 w-48 rounded-md bg-gray-200 motion-safe:animate-pulse " />

          <div className="h-4 w-72 max-w-full rounded-md bg-gray-200 motion-safe:animate-pulse " />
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
        <div className="rounded-xl bg-red-50 p-4 text-red-600  ">
          <AlertCircle
            size={28}
            aria-hidden="true"
          />
        </div>

        <h1 className="text-lg font-semibold text-gray-900 ">
          Unable to load your business
        </h1>

        <p className="max-w-sm text-sm text-gray-500 ">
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
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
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

  if (teamContext.isPending) {
    return <div role="status" className="flex min-h-64 items-center justify-center text-sm text-gray-500">Loading your workspace access…</div>;
  }

  if (teamContext.data && !hasAnalyticsAccess) {
    return <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your workspace</h1>
        <p className="mt-1 text-sm text-gray-500">Queues assigned to your team role at {business.name}.</p>
      </div>
      {resources.isLoading ? <DashboardReportingSkeleton /> : resources.queues.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {resources.queues.map((queue) => <Link key={queue.id} to={buildQueueManagementRoute(queue.id, { tab: "all" })} className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-primary-300 hover:shadow-soft">
          <p className="font-semibold text-gray-900">{queue.name}</p>
          <p className="mt-2 text-sm text-gray-500">{queue.isActive ? "Available queue" : "Inactive queue"}</p>
          <span className="mt-4 inline-flex text-sm font-semibold text-primary-700">Open queue</span>
        </Link>)}
      </div> : <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">No queues are assigned to your team account yet.</div>}
    </section>;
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
