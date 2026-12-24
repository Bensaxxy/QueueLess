import { ChevronLeft, ChevronRight } from "lucide-react";

import { CUSTOMER_PAGE_SIZES } from "../constants/customers.constants";

import type { CustomerPagination as Pagination } from "../types/customers.types";

interface CustomerPaginationProps {
  pagination: Pagination;

  isFetching?: boolean;

  onPageChange: (page: number) => void;

  onLimitChange: (limit: number) => void;
}

const BUTTON_CLASS =
  "inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40   ";

export default function CustomerPagination({
  pagination,

  isFetching = false,

  onPageChange,

  onLimitChange,
}: CustomerPaginationProps) {
  const {
    page,

    limit,

    totalItems,

    totalPages,
  } = pagination;

  const start =
    totalItems === 0 ? 0 : Math.min((page - 1) * limit + 1, totalItems);

  const end = Math.min(page * limit, totalItems);

  return (
    <div className="flex flex-col gap-4 border-t border-gray-200 p-4  sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-gray-500 ">
          Showing {start}–{end} of {totalItems.toLocaleString()}
        </p>

        <select
          aria-label="Records per page"
          value={limit}
          disabled={isFetching}
          onChange={(event) => onLimitChange(Number(event.target.value))}
          className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm   "
        >
          {CUSTOMER_PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size} per page
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <button
          type="button"
          aria-label="Previous page"
          disabled={isFetching || !pagination.hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
          className={BUTTON_CLASS}
        >
          <ChevronLeft size={18} />
        </button>

        <p className="text-sm tabular-nums text-gray-600 ">
          Page {page} of {Math.max(1, totalPages)}
        </p>

        <button
          type="button"
          aria-label="Next page"
          disabled={isFetching || !pagination.hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className={BUTTON_CLASS}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
