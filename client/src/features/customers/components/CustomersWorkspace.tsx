import { useEffect } from "react";

import { RefreshCw, AlertCircle, WifiOff } from "lucide-react";

import axios from "axios";

import { useBusinessResources } from "../../business/hooks/useBusinessResources";

import BusinessResourceStatus from "../../business/components/BusinessResourceStatus";

import { isBusinessResourceMissing } from "../../business/utils/business-resources.utils";

import { useCustomers, isCustomerAccessDenied } from "../hooks/useCustomers";

import { useCustomerFilters } from "../hooks/useCustomerFilters";

import CustomerSummary from "./CustomerSummary";

import CustomerFilters from "./CustomerFilters";

import CustomerTable from "./CustomerTable";

import CustomerPagination from "./CustomerPagination";

interface CustomersWorkspaceProps {
  businessId: string;

  timezone?: string;
}

function CustomersSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer records"
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-xl bg-gray-200 motion-safe:animate-pulse "
          />
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-gray-200 p-4 ">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}
            className="h-14 rounded-lg bg-gray-100 motion-safe:animate-pulse "
          />
        ))}
      </div>
    </div>
  );
}

export default function CustomersWorkspace({
  businessId,

  timezone,
}: CustomersWorkspaceProps) {
  const filters = useCustomerFilters();

  const resources = useBusinessResources(businessId);

  const customersQuery = useCustomers(businessId, filters.query);

  const accessDenied = isCustomerAccessDenied(customersQuery.error);

  const rateLimited =
    axios.isAxiosError(customersQuery.error) &&
    customersQuery.error.response?.status === 429;

  const data = accessDenied ? undefined : customersQuery.data;

  const isOffline = customersQuery.fetchStatus === "paused";

  const totalPages = data?.pagination.totalPages;

  const currentPage = filters.query.page;

  const isQueueMissing = isBusinessResourceMissing(
    resources.queueOptions,
    filters.query.queueId,
    resources.isComplete,
  );

  const isServiceMissing = isBusinessResourceMissing(
    resources.serviceOptions,
    filters.query.serviceId,
    resources.isComplete,
  );

  const setPage = filters.setPage;

  useEffect(() => {
    if (totalPages === undefined) {
      return;
    }

    const lastPage = Math.max(1, totalPages);

    if (currentPage > lastPage) {
      setPage(lastPage);
    }
  }, [currentPage, totalPages, setPage]);

  const canRefresh =
    !customersQuery.isFetching && !isOffline && !accessDenied && !rateLimited;

  const refresh = () => {
    if (!canRefresh) {
      return;
    }

    void customersQuery.refetch({
      cancelRefetch: false,
    });
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900  sm:text-3xl">
            Customers
          </h1>

          <p className="mt-2 text-sm text-gray-500 ">
            Monitor customer visits across your business queues.
          </p>
        </div>

        <button
          type="button"
          disabled={!canRefresh}
          onClick={refresh}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 disabled:opacity-50   "
        >
          <RefreshCw
            size={17}
            aria-hidden="true"
            className={
              customersQuery.isFetching ? "motion-safe:animate-spin" : ""
            }
          />

          {customersQuery.isFetching ? "Updating..." : "Refresh"}
        </button>
      </header>

      {isOffline && !accessDenied && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-700  "
        >
          <WifiOff size={18} />

          {data
            ? "Connection unavailable. Showing previously loaded records."
            : "Waiting for an internet connection."}
        </div>
      )}

      {rateLimited && (
        <div
          role="status"
          className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700  "
        >
          Customer updates have been temporarily limited. Navigate away and
          return later to resume updates.
        </div>
      )}

      {data && <CustomerSummary summary={data.summary} />}

      {!accessDenied && (
        <div className="space-y-3">
          <BusinessResourceStatus resources={resources} />

          <CustomerFilters
            filters={filters}
            resources={resources}
            isQueueMissing={isQueueMissing}
            isServiceMissing={isServiceMissing}
          />
        </div>
      )}

      {!data && customersQuery.isPending && !isOffline && <CustomersSkeleton />}

      {!data && customersQuery.isError && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-10 text-center "
        >
          <AlertCircle size={28} className="text-red-500" />

          <h2 className="font-semibold text-gray-900 ">
            {accessDenied ? "Access unavailable" : "Unable to load customers"}
          </h2>

          <p className="text-sm text-gray-500 ">
            {accessDenied
              ? "You do not have access to these customer records."
              : "Customer records could not be retrieved."}
          </p>

          {canRefresh && (
            <button
              type="button"
              onClick={refresh}
              className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {data && (
        <>
          {customersQuery.isError && !rateLimited && (
            <div
              role="status"
              className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700  "
            >
              The latest update failed. Previously loaded customer records are
              being displayed.
            </div>
          )}

          <section
            aria-label="Customer records"
            aria-busy={customersQuery.isFetching}
            className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white  "
          >
            <div className="border-b border-gray-200 p-4 ">
              <h2 className="font-semibold text-gray-900 ">
                Customer records
              </h2>

              <p className="mt-1 text-xs text-gray-500 ">
                {data.pagination.totalItems.toLocaleString()} matching visits
              </p>
            </div>

            <CustomerTable
              customers={data.customers}
              timezone={timezone}
              hasActiveFilters={filters.hasActiveFilters}
              onResetFilters={filters.resetFilters}
            />

            <CustomerPagination
              pagination={data.pagination}
              isFetching={customersQuery.isFetching}
              onPageChange={filters.setPage}
              onLimitChange={filters.setLimit}
            />
          </section>
        </>
      )}
    </div>
  );
}
