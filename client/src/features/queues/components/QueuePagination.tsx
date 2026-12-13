import { ChevronLeft, ChevronRight } from "lucide-react";

import Button from "../../../components/ui/Button";

import type { QueuePagination as Pagination } from "../types/queue.types";

interface QueuePaginationProps {
  pagination: Pagination;

  onPageChange: (page: number) => void;

  isLoading?: boolean;
}

export default function QueuePagination({
  pagination,
  onPageChange,
  isLoading = false,
}: QueuePaginationProps) {
  if (pagination.totalItems === 0) {
    return null;
  }

  const firstItem = (pagination.page - 1) * pagination.limit + 1;

  const lastItem = Math.min(
    pagination.page * pagination.limit,
    pagination.totalItems,
  );

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">
      <p className="text-sm text-gray-500">
        Showing{" "}
        <span className="font-medium text-gray-900">
          {firstItem}–{lastItem}
        </span>{" "}
        of {pagination.totalItems} queues
      </p>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={isLoading || !pagination.hasPreviousPage}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>

        <span className="text-sm text-gray-500">
          {pagination.page} / {pagination.totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          disabled={isLoading || !pagination.hasNextPage}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
