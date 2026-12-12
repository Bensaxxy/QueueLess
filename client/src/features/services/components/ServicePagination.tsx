
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import type {
  ServicePagination as PaginationData,
} from "../types/service.types";

interface ServicePaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const ServicePagination = ({
  pagination,
  onPageChange,
  isLoading = false,
}: ServicePaginationProps) => {
  const {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  const firstItem =
    totalItems === 0
      ? 0
      : Math.min(
          (page - 1) * limit + 1,
          totalItems
        );

  const lastItem = Math.min(
    page * limit,
    totalItems
  );

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">
      <p className="text-sm text-gray-500">
        Showing{" "}
        <span className="font-medium text-gray-900">
          {firstItem}–{lastItem}
        </span>{" "}
        of{" "}
        <span className="font-medium text-gray-900">
          {totalItems}
        </span>{" "}
        services
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Service pagination"
          className="flex items-center gap-3"
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous page"
            disabled={
              !hasPreviousPage || isLoading
            }
            onClick={() =>
              onPageChange(page - 1)
            }
          >
            <ChevronLeft size={18} />
          </Button>

          <span className="text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next page"
            disabled={
              !hasNextPage || isLoading
            }
            onClick={() =>
              onPageChange(page + 1)
            }
          >
            <ChevronRight size={18} />
          </Button>
        </nav>
      )}
    </div>
  );
};

export default ServicePagination;
