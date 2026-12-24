import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  CUSTOMER_RECORDS_CONFIG,
  CUSTOMER_RECORDS_TABS,
  CUSTOMER_RECORDS_STATUS_OPTIONS,
  CUSTOMER_RECORDS_SORT_OPTIONS,
} from "../constants/customer-records.constants";

import type {
  CustomerRecordsTab,
  CustomerRecordsStatusFilter,
  CustomerRecordsSortField,
  CustomerRecordsSortOrder,
} from "../types/customer-records.types";

interface CustomerRecordsFiltersProps {
  activeTab: CustomerRecordsTab;

  search: string;

  status: CustomerRecordsStatusFilter;

  sortBy: CustomerRecordsSortField;

  sortOrder: CustomerRecordsSortOrder;

  onTabChange: (
    tab: CustomerRecordsTab,
  ) => void;

  onSearchChange: (
    search: string,
  ) => void;

  onStatusChange: (
    status: CustomerRecordsStatusFilter,
  ) => void;

  onSortChange: (
    sortBy: CustomerRecordsSortField,
    sortOrder: CustomerRecordsSortOrder,
  ) => void;
}

export default function CustomerRecordsFilters({
  activeTab,
  search,
  status,
  sortBy,
  sortOrder,
  onTabChange,
  onSearchChange,
  onStatusChange,
  onSortChange,
}: CustomerRecordsFiltersProps) {
  const statusOptions =
    CUSTOMER_RECORDS_STATUS_OPTIONS[
      activeTab
    ];

  return (
    <div className="space-y-4">
      {/* Navigation tabs */}

      <div
        role="group"
        aria-label="Customer record categories"
        className="flex gap-5 overflow-x-auto border-b border-gray-200"
      >
        {CUSTOMER_RECORDS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={
              activeTab === tab.value
            }
            onClick={() =>
              onTabChange(tab.value)
            }
            className={`shrink-0 whitespace-nowrap border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
              activeTab === tab.value
                ? "border-emerald-600 text-emerald-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and filters */}

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />

          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search name or ticket number..."
            value={search}
            maxLength={
              CUSTOMER_RECORDS_CONFIG
                .MAX_SEARCH_LENGTH
            }
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-10 text-sm text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 [&::-webkit-search-cancel-button]:hidden"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear customer search"
              onClick={() =>
                onSearchChange("")
              }
              className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex">
          {/* Status filter */}

          <select
            aria-label="Filter customer status"
            value={status}
            disabled={
              statusOptions.length === 1
            }
            onChange={(event) => {
              const selected =
                statusOptions.find(
                  (option) =>
                    option.value ===
                    event.target.value,
                );

              if (selected) {
                onStatusChange(
                  selected.value,
                );
              }
            }}
            className="h-11 min-w-0 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-gray-50 disabled:text-gray-400"
          >
            {statusOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          {/* Sort filter */}

          <div className="relative min-w-0">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />

            <select
              aria-label="Sort customer records"
              value={`${sortBy}:${sortOrder}`}
              onChange={(event) => {
                const selected =
                  CUSTOMER_RECORDS_SORT_OPTIONS.find(
                    (option) =>
                      `${option.sortBy}:${option.sortOrder}` ===
                      event.target.value,
                  );

                if (selected) {
                  onSortChange(
                    selected.sortBy,
                    selected.sortOrder,
                  );
                }
              }}
              className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            >
              {CUSTOMER_RECORDS_SORT_OPTIONS.map(
                (option) => (
                  <option
                    key={`${option.sortBy}:${option.sortOrder}`}
                    value={`${option.sortBy}:${option.sortOrder}`}
                  >
                    {option.label}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}