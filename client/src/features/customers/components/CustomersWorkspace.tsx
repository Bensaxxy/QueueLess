import { useEffect } from "react";

import { RefreshCw, AlertCircle, UsersRound } from "lucide-react";

import axios from "axios";

import { useBusinessResources } from "../../business/hooks/useBusinessResources";

import BusinessResourceStatus from "../../business/components/BusinessResourceStatus";

import { isBusinessResourceMissing } from "../../business/utils/business-resources.utils";

import { useCustomers, isCustomerAccessDenied } from "../hooks/useCustomers";

import { useCustomerFilters } from "../hooks/useCustomerFilters";

import DataState from "../../../components/common/DataState";

import CustomerSummary from "./CustomerSummary";

import CustomerFilters from "./CustomerFilters";

import CustomerTable from "./CustomerTable";

import CustomerPagination from "./CustomerPagination";

interface CustomersWorkspaceProps {
  businessId: string;

  timezone?: string;
}

export default function CustomersWorkspace({
  businessId,

  timezone,
}: CustomersWorkspaceProps) {
  const filters = useCustomerFilters();

  const resources = useBusinessResources(businessId);

  const customersQuery = useCustomers(
    businessId,

    filters.query,

    {
      enabled: !filters.hasInvalidRouteFilters,
    },
  );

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

  if (filters.hasInvalidRouteFilters) {
    return (
      <div
        role="alert"
        className="flex min-h-[350px] flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <AlertCircle
          size={32}
          aria-hidden="true"
          className="text-amber-500"
        />

        <h1 className="text-lg font-semibold text-gray-900">
          Invalid customer filters
        </h1>

        <p className="max-w-sm text-sm text-gray-500">
          This link contains an invalid queue,
          service or ticket status filter.
          Reset the filters to continue.
        </p>

        <button
          type="button"
          onClick={filters.resetFilters}
          className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Reset filters
        </button>
      </div>
    );
  }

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

      {rateLimited && data && (
        <div role="status" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
          Customer updates have been temporarily limited. Previously loaded records are displayed.
        </div>
      )}

      <DataState
        data={data}
        error={customersQuery.error}
        isPending={customersQuery.isPending}
        isFetching={customersQuery.isFetching}
        isError={customersQuery.isError && (!rateLimited || !data)}
        isPaused={customersQuery.fetchStatus === "paused"}
        isEmpty={data?.customers.length === 0}
        loadingTitle="Loading customer records..."
        emptyTitle={
          filters.hasActiveFilters
            ? "No matching customer records"
            : "No customer records yet"
        }
        emptyDescription={
          filters.hasActiveFilters
            ? "Adjust your filters to find customer records."
            : "Customer visits will appear here when customers join your queues."
        }
        emptyIcon={UsersRound}
        onRetry={() => {
          void customersQuery.refetch();
        }}
      >
        {(data) => (
          <>
            <CustomerSummary summary={data.summary} />
          <section
            aria-label="Customer records"
            aria-busy={customersQuery.isFetching}
            className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white  "
          >
            <div className="border-b border-gray-200 p-4 ">
              <h2 className="font-semibold text-gray-900 ">Customer records</h2>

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
      </DataState>
    </div>
  );
}
