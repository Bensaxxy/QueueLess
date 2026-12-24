import { useEffect, useState } from "react";

import { useQueueManagementRouteTab } from "../../queues/hooks/useQueueManagementRouteTab";

import {
  UsersRound,
  SearchX,
  RefreshCw,
  AlertCircle,
  WifiOff,
  History,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import CustomerRecordsFilters from "./CustomerRecordsFilters";

import CustomerRecordsTable from "./CustomerRecordsTable";

import CustomerRecordCard from "./CustomerRecordCard";

import CustomerRecordsPagination from "./CustomerRecordsPagination";

import CustomerRecordsSkeleton from "./CustomerRecordsSkeleton";

import CustomerEmptyState from "./CustomerEmptyState";
import { EXECUTION_LAYOUT } from "../constants/execution-layout.constants";
import { useExecutionCustomerRecords } from "../hooks/useExecutionCustomerRecords";

import {
  CUSTOMER_RECORDS_CONFIG,
  CUSTOMER_RECORDS_TAB_STATUS,
  DEFAULT_CUSTOMER_RECORDS_PARAMS,
} from "../constants/customer-records.constants";

import { isPermanentExecutionError } from "../utils/queue-execution.utils";

import type {
  CustomerRecordsTab,
  CustomerRecordsParams,
  CustomerRecordsStatusFilter,
  CustomerRecordsSortField,
  CustomerRecordsSortOrder,
  CustomerRecordActionHandler,
  CustomerRecordDetailsHandler,
} from "../types/customer-records.types";

import type { ExecutionQueue } from "../types/queue-execution.types";

interface CustomerRecordsProps {
  businessId: string;

  queueId: string;

  queue: Pick<ExecutionQueue, "isActive" | "status">;

  executionRevision: number;

  canExecute: boolean;

  isOnline: boolean;

  isActionPending?: boolean;

  onAction?: CustomerRecordActionHandler;

  onViewDetails?: CustomerRecordDetailsHandler;
}

export default function CustomerRecords({
  businessId,
  queueId,
  queue,
  executionRevision,
  canExecute,
  isOnline,
  isActionPending = false,
  onAction,
  onViewDetails,
}: CustomerRecordsProps) {
  const {
    activeTab,
    setActiveTab,
    isReadOnly,
  } = useQueueManagementRouteTab({
    isArchived: !queue.isActive,
    status: queue.status,
  });

  const [search, setSearch] = useState("");

  const [now, setNow] = useState(() => Date.now());

  const [params, setParams] = useState<CustomerRecordsParams>(() => ({
    ...DEFAULT_CUSTOMER_RECORDS_PARAMS,
    status: CUSTOMER_RECORDS_TAB_STATUS[activeTab],
    sortBy:
      activeTab === "history" || activeTab === "all"
        ? "updatedAt"
        : "queueOrder",
    sortOrder:
      activeTab === "history" || activeTab === "all" ? "desc" : "asc",
  }));

  const normalizedSearch = search.trim();

  const isSearchPending = normalizedSearch !== params.search;

  const recordsQuery = useExecutionCustomerRecords(businessId, queueId, params);

  const data = recordsQuery.data;

  const hasPermanentError =
    recordsQuery.isError && isPermanentExecutionError(recordsQuery.error);

  const hasMatchingRevision = data?.executionRevision === executionRevision;

  const isDataStale =
    !recordsQuery.dataUpdatedAt ||
    now - recordsQuery.dataUpdatedAt >=
      CUSTOMER_RECORDS_CONFIG.STALE_THRESHOLD;

  const canExecuteRecordActions =
    !isReadOnly &&
    canExecute &&
    isOnline &&
    !isSearchPending &&
    !isDataStale &&
    !recordsQuery.isError &&
    !recordsQuery.isPaused &&
    !recordsQuery.isPlaceholderData &&
    !isActionPending &&
    hasMatchingRevision;

  // --------------------------------------------------
  // Debounced customer search
  // --------------------------------------------------

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setParams((previous) => {
        if (previous.search === normalizedSearch) {
          return previous;
        }

        return {
          ...previous,

          search: normalizedSearch,

          page: 1,
        };
      });
    }, CUSTOMER_RECORDS_CONFIG.SEARCH_DEBOUNCE);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [normalizedSearch]);

  // --------------------------------------------------
  // Data freshness monitoring
  // --------------------------------------------------

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 5_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setNow(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // --------------------------------------------------
  // Synchronize records when the overview changes
  // --------------------------------------------------

  const refetchRecords = recordsQuery.refetch;

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    void refetchRecords({
      cancelRefetch: false,
    });
  }, [executionRevision, isOnline, refetchRecords]);

  useEffect(() => {
    if (!data || recordsQuery.isError) {
      return;
    }

    const totalPages = Math.max(1, data.pagination.totalPages);

    if (params.page <= totalPages) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setParams((previous) =>
        previous.page > totalPages
          ? { ...previous, page: totalPages }
          : previous,
      );
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [data, params.page, recordsQuery.isError]);
  // --------------------------------------------------
  // Tab changes
  // --------------------------------------------------

  const handleTabChange = (tab: CustomerRecordsTab) => {
    setActiveTab(tab);

    setParams((previous) => ({
      ...previous,

      page: 1,

      search: normalizedSearch,

      status: CUSTOMER_RECORDS_TAB_STATUS[tab],

      sortBy: tab === "history" || tab === "all" ? "updatedAt" : "queueOrder",

      sortOrder: tab === "history" || tab === "all" ? "desc" : "asc",
    }));
  };

  // --------------------------------------------------
  // Status filtering
  // --------------------------------------------------

  const handleStatusChange = (status: CustomerRecordsStatusFilter) => {
    setParams((previous) => ({
      ...previous,

      page: 1,

      search: normalizedSearch,

      status,
    }));
  };

  // --------------------------------------------------
  // Sorting
  // --------------------------------------------------

  const handleSortChange = (
    sortBy: CustomerRecordsSortField,
    sortOrder: CustomerRecordsSortOrder,
  ) => {
    setParams((previous) => ({
      ...previous,

      page: 1,

      search: normalizedSearch,

      sortBy,

      sortOrder,
    }));
  };

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const handlePageChange = (page: number) => {
    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > CUSTOMER_RECORDS_CONFIG.MAX_PAGE
    ) {
      return;
    }

    setParams((previous) => ({
      ...previous,

      page,
    }));
  };

  // --------------------------------------------------
  // Empty state information
  // --------------------------------------------------

  const hasSearch = params.search.length > 0;

  const hasStatusFilter =
    params.status !== CUSTOMER_RECORDS_TAB_STATUS[activeTab];

  const hasFilters = hasSearch || hasStatusFilter;

  const emptyTitle = hasFilters
    ? "No matching customers"
    : activeTab === "waiting"
      ? "Your waiting queue is empty"
      : activeTab === "active"
        ? "No active customers"
        : activeTab === "history"
          ? "No customer history yet"
          : "No customer records";

  const emptyDescription = hasFilters
    ? "Try a different search or change the selected status filter."
    : activeTab === "waiting"
      ? "Customers will appear here when they join your queue."
      : activeTab === "active"
        ? "Waiting, called and in-service customers will appear here."
        : activeTab === "history"
          ? "Completed, skipped and cancelled tickets will appear here."
          : "Customer records will appear after your first ticket is issued.";

  const emptyIcon = hasFilters
    ? SearchX
    : activeTab === "history"
      ? History
      : UsersRound;

  const showInitialLoading = recordsQuery.isPending && isOnline && !data;
  const isCorrectingPage = Boolean(
    data && params.page > Math.max(1, data.pagination.totalPages),
  );
  const showError =
    hasPermanentError || (!data && (recordsQuery.isError || !isOnline));

  return (
    <section
      aria-labelledby="customer-records-heading"
      className={`${EXECUTION_LAYOUT.SECTION} space-y-5`}
    >
      {/* Section header */}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <UsersRound className="size-5" />
          </div>

          <div>
            <h2
              id="customer-records-heading"
              className="font-semibold text-gray-900"
            >
              Customer records
            </h2>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Monitor and manage customers in this queue.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0"
          disabled={!isOnline || recordsQuery.isFetching}
          onClick={() => void recordsQuery.refetch()}
        >
          <RefreshCw
            aria-hidden="true"
            className={`size-4 ${
              recordsQuery.isFetching
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {/* Customer filters */}

      <CustomerRecordsFilters
        activeTab={activeTab}
        search={search}
        status={params.status}
        sortBy={params.sortBy}
        sortOrder={params.sortOrder}
        onTabChange={handleTabChange}
        onSearchChange={setSearch}
        onStatusChange={handleStatusChange}
        onSortChange={handleSortChange}
      />

      {/* Initial loading */}

      {showInitialLoading || isCorrectingPage ? (
        <CustomerRecordsSkeleton />
      ) : showError ? (
        /* Request failure */

        <div
          role="alert"
          className="flex flex-col items-center rounded-xl border border-gray-200 px-5 py-12 text-center"
        >
          <div className="flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            {!isOnline ? (
              <WifiOff className="size-7" />
            ) : (
              <AlertCircle className="size-7" />
            )}
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            {!isOnline
              ? "You're offline"
              : hasPermanentError
                ? "Customer records unavailable"
                : "Unable to load customers"}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {!isOnline
              ? "Reconnect to the internet to retrieve customer records."
              : hasPermanentError
                ? "The requested records could not be accessed. Check the queue and your account permissions."
                : "Something went wrong while retrieving customer records. Please try again."}
          </p>

          {!hasPermanentError && (
            <Button
              variant="outline"
              className="mt-5"
              disabled={!isOnline || recordsQuery.isFetching}
              onClick={() => void recordsQuery.refetch()}
            >
              <RefreshCw className="size-4" />
              Try again
            </Button>
          )}
        </div>
      ) : data ? (
        <>
          {/* Stale or unsynchronized data */}

          {(!isOnline ||
            recordsQuery.isError ||
            isDataStale ||
            recordsQuery.isPaused ||
            !hasMatchingRevision) && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />

              <span>
                {!isOnline
                  ? "Showing last available customer records. Execution actions are disabled while offline."
                  : !hasMatchingRevision
                    ? "Customer records and the queue overview are synchronizing. Execution actions are temporarily disabled."
                    : "Customer records may be outdated. Refresh to confirm the latest information."}
              </span>
            </div>
          )}

          {/* Results information */}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-sm text-gray-500">
              <span className="font-semibold text-gray-900">
                {data.pagination.totalItems.toLocaleString()}
              </span>{" "}
              {data.pagination.totalItems === 1
                ? "customer record"
                : "customer records"}
            </p>

            {(isSearchPending || recordsQuery.isFetching) && (
              <span className="flex items-center gap-2 text-xs text-gray-400">
                <RefreshCw className="size-3.5 animate-spin" />

                {isSearchPending ? "Searching..." : "Updating..."}
              </span>
            )}
          </div>

          {/* Customer results */}

          {data.tickets.length > 0 ? (
            <>
              {/* Desktop customer records */}

              <div className={EXECUTION_LAYOUT.DESKTOP_RECORDS}>
                <div className="min-w-0 overflow-x-auto rounded-xl">
                  <CustomerRecordsTable
                    tickets={data.tickets}
                    canExecute={canExecuteRecordActions}
                    isActionPending={isActionPending}
                    onAction={onAction}
                    onViewDetails={onViewDetails}
                  />
                </div>
              </div>

              {/* Mobile and tablet customer records */}

              <div className={EXECUTION_LAYOUT.MOBILE_RECORDS_GRID}>
                {data.tickets.map((ticket) => (
                  <CustomerRecordCard
                    key={ticket.id}
                    ticket={ticket}
                    canExecute={canExecuteRecordActions}
                    isActionPending={isActionPending}
                    onAction={onAction}
                    onViewDetails={onViewDetails}
                  />
                ))}
              </div>

              {/* Pagination */}

              <CustomerRecordsPagination
                pagination={data.pagination}
                isFetching={recordsQuery.isFetching || isSearchPending}
                onPageChange={handlePageChange}
              />
            </>
          ) : (
            /* Empty customer records */

            <div className="rounded-xl border border-dashed border-gray-200">
              <CustomerEmptyState
                icon={emptyIcon}
                title={emptyTitle}
                description={emptyDescription}
              />

              {hasFilters && (
                <div className="flex justify-center pb-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch("");

                      setParams((previous) => ({
                        ...previous,

                        page: 1,

                        search: "",

                        status: CUSTOMER_RECORDS_TAB_STATUS[activeTab],
                      }));
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      ) : null}
    </section>
  );
}
