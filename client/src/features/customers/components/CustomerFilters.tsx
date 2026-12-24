import { Search, RotateCcw } from "lucide-react";

import { CUSTOMER_STATUS_OPTIONS } from "../constants/customers.constants";

import type { useCustomerFilters } from "../hooks/useCustomerFilters";

import type {
  CustomerResourceOption,
  CustomerTicketStatus,
} from "../types/customers.types";

interface CustomerFiltersProps {
  filters: ReturnType<typeof useCustomerFilters>;

  queues?: readonly CustomerResourceOption[];

  services?: readonly CustomerResourceOption[];
}

const SELECT_CLASS =
  "min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-primary-500   ";

export default function CustomerFilters({
  filters,

  queues,

  services,
}: CustomerFiltersProps) {
  return (
    <section aria-label="Customer filters" className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -trangray-y-1/2 text-gray-400"
          />

          <input
            type="search"
            aria-label="Search customers"
            value={filters.search}
            maxLength={100}
            onChange={(event) => filters.setSearch(event.target.value)}
            placeholder="Search customer name or ticket number..."
            className={`${SELECT_CLASS} pl-10`}
          />
        </div>

        <select
          aria-label="Ticket status"
          value={filters.query.status ?? ""}
          onChange={(event) =>
            filters.setStatus(
              event.target.value
                ? (event.target.value as CustomerTicketStatus)
                : undefined,
            )
          }
          className={`${SELECT_CLASS} lg:w-44`}
        >
          <option value="">All statuses</option>

          {CUSTOMER_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {queues && (
          <select
            aria-label="Filter by queue"
            value={filters.query.queueId ?? ""}
            onChange={(event) =>
              filters.setQueueId(event.target.value || undefined)
            }
            className={`${SELECT_CLASS} lg:w-48`}
          >
            <option value="">All queues</option>

            {queues.map((queue) => (
              <option key={queue.id} value={queue.id}>
                {queue.name}
              </option>
            ))}
          </select>
        )}

        {services && (
          <select
            aria-label="Filter by service"
            value={filters.query.serviceId ?? ""}
            onChange={(event) =>
              filters.setServiceId(event.target.value || undefined)
            }
            className={`${SELECT_CLASS} lg:w-48`}
          >
            <option value="">All services</option>

            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Sort customer records"
          value={`${filters.query.sortBy}:${filters.query.sortOrder}`}
          onChange={(event) => {
            switch (event.target.value) {
              case "joinedAt:asc":
                filters.setSort("joinedAt", "asc");
                break;

              case "updatedAt:desc":
                filters.setSort("updatedAt", "desc");
                break;

              default:
                filters.setSort("joinedAt", "desc");
            }
          }}
          className={`${SELECT_CLASS} sm:w-48`}
        >
          <option value="joinedAt:desc">Newest arrivals</option>

          <option value="joinedAt:asc">Oldest arrivals</option>

          <option value="updatedAt:desc">Recently updated</option>
        </select>

        {filters.hasActiveFilters && (
          <button
            type="button"
            onClick={filters.resetFilters}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary-600 "
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset filters
          </button>
        )}
      </div>
    </section>
  );
}
