import { Search, RotateCcw } from "lucide-react";

import BusinessResourceSelect from "../../business/components/BusinessResourceSelect";

import type { useBusinessResources } from "../../business/hooks/useBusinessResources";

import { CUSTOMER_STATUS_OPTIONS } from "../constants/customers.constants";

import type { useCustomerFilters } from "../hooks/useCustomerFilters";

import type { CustomerTicketStatus } from "../types/customers.types";

interface CustomerFiltersProps {
  filters: ReturnType<typeof useCustomerFilters>;

  resources: ReturnType<typeof useBusinessResources>;

  isQueueMissing?: boolean;

  isServiceMissing?: boolean;
}

const INPUT_CLASS =
  "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

const LABEL_CLASS =
  "block text-sm font-medium text-slate-700 dark:text-slate-300";

export default function CustomerFilters({
  filters,

  resources,

  isQueueMissing = false,

  isServiceMissing = false,
}: CustomerFiltersProps) {
  return (
    <section aria-label="Customer filters" className="space-y-4">
      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* Search */}

        <div className="min-w-0 space-y-1.5">
          <label htmlFor="customer-search" className={LABEL_CLASS}>
            Search
          </label>

          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="customer-search"
              type="search"
              value={filters.search}
              maxLength={100}
              onChange={(event) => filters.setSearch(event.target.value)}
              placeholder="Name or ticket number"
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>
        </div>

        {/* Ticket status */}

        <div className="space-y-1.5">
          <label htmlFor="customer-status" className={LABEL_CLASS}>
            Status
          </label>

          <select
            id="customer-status"
            value={filters.query.status ?? ""}
            onChange={(event) =>
              filters.setStatus(
                event.target.value
                  ? (event.target.value as CustomerTicketStatus)
                  : undefined,
              )
            }
            className={INPUT_CLASS}
          >
            <option value="">All statuses</option>

            {CUSTOMER_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Queue filter */}

        <BusinessResourceSelect
          type="queue"
          value={filters.query.queueId}
          options={resources.queueOptions}
          isLoading={resources.isLoading}
          isComplete={resources.isComplete}
          disabled={resources.isAccessDenied && !filters.query.queueId}
          error={
            isQueueMissing ? "The selected queue is unavailable." : undefined
          }
          onChange={(value) => {
            filters.setQueueId(value ?? undefined);
          }}
        />

        {/* Service filter */}

        <BusinessResourceSelect
          type="service"
          value={filters.query.serviceId}
          options={resources.serviceOptions}
          isLoading={resources.isLoading}
          isComplete={resources.isComplete}
          disabled={resources.isAccessDenied && !filters.query.serviceId}
          error={
            isServiceMissing
              ? "The selected service is unavailable."
              : undefined
          }
          onChange={(value) => {
            filters.setServiceId(value ?? undefined);
          }}
        />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        {/* Sorting */}

        <div className="w-full space-y-1.5 sm:w-52">
          <label htmlFor="customer-sort" className={LABEL_CLASS}>
            Sort by
          </label>

          <select
            id="customer-sort"
            value={`${filters.query.sortBy}:${filters.query.sortOrder}`}
            onChange={(event) => {
              switch (event.target.value) {
                case "joinedAt:asc":
                  filters.setSort("joinedAt", "asc");
                  break;

                case "updatedAt:desc":
                  filters.setSort("updatedAt", "desc");
                  break;

                case "ticketNumber:asc":
                  filters.setSort("ticketNumber", "asc");
                  break;

                case "ticketNumber:desc":
                  filters.setSort("ticketNumber", "desc");
                  break;

                default:
                  filters.setSort("joinedAt", "desc");
              }
            }}
            className={INPUT_CLASS}
          >
            <option value="joinedAt:desc">Newest arrivals</option>

            <option value="joinedAt:asc">Oldest arrivals</option>

            <option value="updatedAt:desc">Recently updated</option>

            <option value="ticketNumber:asc">Ticket number (ascending)</option>

            <option value="ticketNumber:desc">
              Ticket number (descending)
            </option>
          </select>
        </div>

        {filters.hasActiveFilters && (
          <button
            type="button"
            onClick={filters.resetFilters}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>
    </section>
  );
}
