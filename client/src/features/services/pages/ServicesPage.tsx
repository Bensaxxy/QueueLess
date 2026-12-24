
import { useState } from "react";

import {
  BriefcaseBusiness,
  CircleCheck,
  CirclePause,
  Layers3,
  Plus,
  SearchX,
  RefreshCw,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import DataState from "../../../components/common/DataState";

import {
  useDebounce,
} from "../../../hooks/useDebounce";

import PageHeader from "../../dashboard/components/PageHeader";

import StatCard from "../../dashboard/components/StatCard";

import ServiceCard from "../components/ServiceCard";

import ServiceFilters from "../components/ServiceFilters";

import ServicePagination from "../components/ServicePagination";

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

  const summary = data?.summary;

  const pagination = data?.pagination;

  const isSearching =
    search.trim() !== debouncedSearch;

  const hasFilters =
    search.trim().length > 0 ||
    status !== "all";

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

      <DataState
        data={isSearching ? undefined : data}
        error={servicesQuery.error}
        isPending={servicesQuery.isPending || isSearching}
        isFetching={servicesQuery.isFetching}
        isError={!isSearching && servicesQuery.isError}
        isPaused={servicesQuery.fetchStatus === "paused"}
        isEmpty={data?.services.length === 0}
        loadingTitle="Loading services..."
        emptyTitle={hasFilters ? "No matching services" : "No services found"}
        emptyDescription={
          hasFilters
            ? "We couldn't find any services matching your search or selected filters."
            : "Create services that customers can select when joining your queues."
        }
        emptyIcon={hasFilters ? SearchX : BriefcaseBusiness}
        emptyAction={
          <Button
            variant={hasFilters ? "outline" : "primary"}
            onClick={hasFilters ? handleClearFilters : handleCreateService}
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
        }
        onRetry={() => {
          void servicesQuery.refetch();
        }}
      >
        {(data) => (
          <>
            <div
              aria-busy={servicesQuery.isFetching}
              className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
            >
              {data.services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEdit={handleEditService}
                  onChangeStatus={setStatusService}
                />
              ))}
            </div>

            {data.services.length > 0 && (
              <ServicePagination
                pagination={data.pagination}
                onPageChange={setPage}
                isLoading={servicesQuery.isFetching}
              />
            )}
          </>
        )}
      </DataState>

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
