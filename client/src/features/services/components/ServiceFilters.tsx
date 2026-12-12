
import {
  Search,
  X,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import {
  SERVICE_SORT_OPTIONS,
} from "../constants/service.constants";

import type {
  ServiceStatusFilter,
  ServiceSortField,
  ServiceSortOrder,
} from "../types/service.types";

interface ServiceFiltersProps {
  search: string;
  status: ServiceStatusFilter;
  sortBy: ServiceSortField;
  sortOrder: ServiceSortOrder;
  onSearchChange: (value: string) => void;
  onStatusChange: (
    value: ServiceStatusFilter
  ) => void;
  onSortChange: (
    sortBy: ServiceSortField,
    sortOrder: ServiceSortOrder
  ) => void;
}

const statusOptions: {
  label: string;
  value: ServiceStatusFilter;
}[] = [
  {
    label: "All services",
    value: "all",
  },
  {
    label: "Active",
    value: "active",
  },
  {
    label: "Inactive",
    value: "inactive",
  },
];

const ServiceFilters = ({
  search,
  status,
  sortBy,
  sortOrder,
  onSearchChange,
  onStatusChange,
  onSortChange,
}: ServiceFiltersProps) => {
  return (
    <section
      aria-label="Service filters"
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={19}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            aria-label="Search services"
            maxLength={100}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search services..."
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-10 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 [&::-webkit-search-cancel-button]:hidden"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          aria-label="Sort services"
          value={`${sortBy}-${sortOrder}`}
          onChange={(event) => {
            const option =
              SERVICE_SORT_OPTIONS.find(
                (item) =>
                  item.value === event.target.value
              );

            if (option) {
              onSortChange(
                option.sortBy,
                option.sortOrder
              );
            }
          }}
          className="h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-600 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 md:w-48"
        >
          {SERVICE_SORT_OPTIONS.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            )
          )}
        </select>
      </div>

      <div
        role="group"
        aria-label="Service availability filter"
        className="flex flex-wrap items-center gap-1 rounded-xl bg-gray-100 p-1 sm:w-fit"
      >
        {statusOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={
              status === option.value
            }
            onClick={() =>
              onStatusChange(option.value)
            }
            className={cn(
              "min-h-9 flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition sm:flex-none sm:text-sm",
              status === option.value
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </section>
  );
};

export default ServiceFilters;
