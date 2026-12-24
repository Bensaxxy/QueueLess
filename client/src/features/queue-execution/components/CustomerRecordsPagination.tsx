import { ChevronLeft, ChevronRight } from "lucide-react";

import Button from "../../../components/ui/Button";

import { CUSTOMER_RECORDS_CONFIG } from "../constants/customer-records.constants";

import type { CustomerRecordsPagination as Pagination } from "../types/customer-records.types";

interface CustomerRecordsPaginationProps {
  pagination: Pagination;

  isFetching?: boolean;

  onPageChange: (page: number) => void;
}

export default function CustomerRecordsPagination({
  pagination,
  isFetching = false,
  onPageChange,
}: CustomerRecordsPaginationProps) {
  const { page, limit, totalItems, totalPages, hasNextPage, hasPreviousPage } =
    pagination;

  if (totalItems === 0) {
    return null;
  }

  const firstItem = (page - 1) * limit + 1;

  const lastItem = Math.min(page * limit, totalItems);

  const navigablePages = Math.min(totalPages, CUSTOMER_RECORDS_CONFIG.MAX_PAGE);

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 pt-5 sm:flex-row">
      <p className="text-sm text-gray-500">
        Showing{" "}
        <span className="font-medium text-gray-700">
          {firstItem.toLocaleString()}–{lastItem.toLocaleString()}
        </span>{" "}
        of{" "}
        <span className="font-medium text-gray-700">
          {totalItems.toLocaleString()}
        </span>{" "}
        customers
      </p>

      <nav
        aria-label="Customer records pagination"
        className="flex items-center gap-3"
      >
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPreviousPage || isFetching}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <span className="whitespace-nowrap text-xs font-medium text-gray-500">
          {page} / {navigablePages}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={!hasNextPage || isFetching || page >= navigablePages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </nav>
    </div>
  );
}
