
import {
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  CircleCheck,
  CirclePause,
  Layers3,
  Plus,
  SearchX,
  RefreshCw,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import {
  getApiError,
} from "../../../lib/api-error";

import {
  useDebounce,
} from "../../../hooks/useDebounce";

import PageHeader from "../../dashboard/components/PageHeader";

import StatCard from "../../dashboard/components/StatCard";

import ServiceCard from "../components/ServiceCard";

import ServiceFilters from "../components/ServiceFilters";

import ServicePagination from "../components/ServicePagination";

import ServiceSkeleton from "../components/ServiceSkeleton";

import ServiceFormModal from "../components/ServiceFormModal";

import ServiceStatusModal from "../components/ServiceStatusModal";

import {
  useServices,
} from "../hooks/useServices";

import {
  DEFAULT_SERVICE_PARAMS,
  SERVICE_CONFIG,
} from "../constants/service.constants";

import type {
  Service,
  ServiceStatusFilter,
  ServiceSortField,
  ServiceSortOrder,
} from "../types/service.types";

const ServicesPage = () => {
  const [search, setSearch] = useState("");

  const [status, setStatus] =
    useState<ServiceStatusFilter>("all");

  const [sortBy, setSortBy] =
    useState<ServiceSortField>("createdAt");

  const [sortOrder, setSortOrder] =
    useState<ServiceSortOrder>("desc");

  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] =
    useState(false);

  const [editingService, setEditingService] =
    useState<Service | null>(null);

  const [statusService, setStatusService] =
    useState<Service | null>(null);

  const debouncedSearch = useDebounce(
    search.trim(),
    SERVICE_CONFIG.SEARCH_DEBOUNCE
  );

  const servicesQuery = useServices({
    ...DEFAULT_SERVICE_PARAMS,
    page,
    search: debouncedSearch,
    status,
    sortBy,
    sortOrder,
  });

  const data = servicesQuery.data;

  const services = data?.services ?? [];

  const summary = data?.summary;

  const pagination = data?.pagination;

  const isSearching =
    search.trim() !== debouncedSearch;

  const hasFilters =
    search.trim().length > 0 ||
    status !== "all";

  useEffect(() => {
    if (!pagination) {
      return;
    }

    const lastPage = Math.max(
      1,
      pagination.totalPages
    );

    if (page > lastPage) {
      setPage(lastPage);
    }
  }, [page, pagination]);

  const handleSearchChange = (
    value: string
  ) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (
    value: ServiceStatusFilter
  ) => {
    setStatus(value);
    setPage(1);
  };

  const handleSortChange = (
    field: ServiceSortField,
    order: ServiceSortOrder
  ) => {
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  const handleCreateService = () => {
    setEditingService(null);
    setIsFormOpen(true);
  };

  const handleEditService = (
    service: Service
  ) => {
    setEditingService(service);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingService(null);
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Services"
        description="Manage the services your business offers and configure estimated service durations."
        actions={
          <Button
            onClick={handleCreateService}
          >
            <Plus size={19} />

            Add service
          </Button>
        }
      />

      {/* Service statistics */}

      <section
        aria-label="Service statistics"
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          title="Total services"
          value={summary?.total ?? "—"}
          description="All configured services"
          icon={Layers3}
          color="blue"
        />

        <StatCard
          title="Active services"
          value={summary?.active ?? "—"}
          description="Available to customers"
          icon={CircleCheck}
          color="green"
        />

        <StatCard
          title="Inactive services"
          value={summary?.inactive ?? "—"}
          description="Currently unavailable"
          icon={CirclePause}
          color="amber"
        />
      </section>

      {/* Search and filters */}

      <ServiceFilters
        search={search}
        status={status}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onSortChange={handleSortChange}
      />

      {/* Results header */}

      <div className="flex items-center justify-between gap-3">
        <p
          aria-live="polite"
          className="text-sm text-gray-500"
        >
          {isSearching ||
          servicesQuery.isPending
            ? "Loading services..."
            : servicesQuery.isError
              ? "Unable to load services"
              : `${pagination?.totalItems ?? 0} ${
                  pagination?.totalItems === 1
                    ? "service"
                    : "services"
                } found`}
        </p>

        <button
          type="button"
          aria-label="Refresh services"
          title="Refresh services"
          disabled={
            servicesQuery.isFetching ||
            isSearching
          }
          onClick={() => {
            void servicesQuery.refetch();
          }}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              servicesQuery.isFetching
                ? "animate-spin motion-reduce:animate-none"
                : ""
            }
          />
        </button>
      </div>

      {/* Loading state */}

      {(servicesQuery.isPending ||
        isSearching) && (
        <ServiceSkeleton />
      )}

      {/* Error state */}

      {!isSearching &&
        servicesQuery.isError && (
          <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertCircle size={30} />
            </div>

            <h2 className="mt-5 text-lg font-semibold text-gray-900">
              Unable to load services
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
              {
                getApiError(
                  servicesQuery.error
                ).message
              }
            </p>

            <Button
              variant="outline"
              className="mt-6"
              isLoading={
                servicesQuery.isFetching
              }
              onClick={() => {
                void servicesQuery.refetch();
              }}
            >
              <RefreshCw size={16} />

              Try again
            </Button>
          </section>
        )}

      {/* Successful response */}

      {!isSearching &&
        servicesQuery.isSuccess && (
          <>
            {services.length > 0 ? (
              <div
                aria-busy={
                  servicesQuery.isFetching
                }
                className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
              >
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onEdit={handleEditService}
                    onChangeStatus={
                      setStatusService
                    }
                  />
                ))}
              </div>
            ) : (
              <section className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600">
                  {hasFilters ? (
                    <SearchX size={36} />
                  ) : (
                    <Layers3 size={36} />
                  )}
                </div>

                <h2 className="mt-6 text-xl font-semibold text-gray-900">
                  {hasFilters
                    ? "No matching services"
                    : "No services yet"}
                </h2>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-500">
                  {hasFilters
                    ? "We couldn't find any services matching your search or selected filters."
                    : "Create your first service to help customers choose what they need and receive accurate waiting time estimates."}
                </p>

                <Button
                  className="mt-6"
                  variant={
                    hasFilters
                      ? "outline"
                      : "primary"
                  }
                  onClick={
                    hasFilters
                      ? handleClearFilters
                      : handleCreateService
                  }
                >
                  {hasFilters ? (
                    "Clear filters"
                  ) : (
                    <>
                      <Plus size={18} />

                      Add your first service
                    </>
                  )}
                </Button>
              </section>
            )}

            {pagination &&
              services.length > 0 && (
                <ServicePagination
                  pagination={pagination}
                  onPageChange={setPage}
                  isLoading={
                    servicesQuery.isFetching
                  }
                />
              )}
          </>
        )}

      {/* Service form modal */}

      {isFormOpen && (
        <ServiceFormModal
          open={isFormOpen}
          service={editingService}
          onClose={handleCloseForm}
        />
      )}

      {/* Availability confirmation modal */}

      {statusService && (
        <ServiceStatusModal
          service={statusService}
          onClose={() =>
            setStatusService(null)
          }
        />
      )}
    </div>
  );
};

export default ServicesPage;
