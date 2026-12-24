import { useEffect, useMemo, useState } from "react";

import { useResourceRouteFilters } from "../../../hooks/useResourceRouteFilters";

import {
  CUSTOMERS_CONFIG,
  DEFAULT_CUSTOMER_QUERY,
  CUSTOMER_PAGE_SIZES,
} from "../constants/customers.constants";

import type {
  CustomerListQuery,
  CustomerTicketStatus,
  CustomerSortField,
  CustomerSortOrder,
} from "../types/customers.types";

export const useCustomerFilters = () => {
  const routeFilters = useResourceRouteFilters();

  const [search, setSearch] = useState("");

  const [appliedSearch, setAppliedSearch] = useState<string>();

  const [page, setPageState] = useState(1);

  const [limit, setLimitState] = useState<number>(
    CUSTOMERS_CONFIG.DEFAULT_LIMIT,
  );

  const [sortBy, setSortBy] = useState<CustomerSortField>(
    DEFAULT_CUSTOMER_QUERY.sortBy,
  );

  const [sortOrder, setSortOrder] = useState<CustomerSortOrder>(
    DEFAULT_CUSTOMER_QUERY.sortOrder,
  );

  const { queueId, serviceId, status } = routeFilters.filters;

  const filterScope = JSON.stringify([queueId, serviceId, status]);

  const [paginationScope, setPaginationScope] = useState(filterScope);

  const effectivePage = paginationScope === filterScope ? page : 1;

  useEffect(() => {
    const timeout = window.setTimeout(
      () => {
        const normalizedSearch = search.trim() || undefined;

        if (normalizedSearch !== appliedSearch) {
          setAppliedSearch(normalizedSearch);

          setPageState(1);
        }
      },

      CUSTOMERS_CONFIG.SEARCH_DEBOUNCE_MS,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search, appliedSearch]);

  const query = useMemo<CustomerListQuery>(
    () => ({
      page: effectivePage,

      limit,

      search: appliedSearch,

      queueId: queueId ?? undefined,

      serviceId: serviceId ?? undefined,

      status: status ?? undefined,

      sortBy,

      sortOrder,
    }),

    [
      effectivePage,
      limit,
      appliedSearch,
      queueId,
      serviceId,
      status,
      sortBy,
      sortOrder,
    ],
  );

  const setStatus = (value?: CustomerTicketStatus) => {
    setPageState(1);

    routeFilters.updateRouteFilters({
      ...routeFilters.filters,

      status: value ?? null,
    });
  };

  const setQueueId = (value?: string) => {
    setPageState(1);

    routeFilters.updateRouteFilters({
      ...routeFilters.filters,

      queueId: value ?? null,
    });
  };

  const setServiceId = (value?: string) => {
    setPageState(1);

    routeFilters.updateRouteFilters({
      ...routeFilters.filters,

      serviceId: value ?? null,
    });
  };

  const setSort = (
    field: CustomerSortField,

    order: CustomerSortOrder,
  ) => {
    setSortBy(field);

    setSortOrder(order);

    setPageState(1);
  };

  const setPage = (value: number) => {
    if (!Number.isFinite(value)) {
      return;
    }

    setPaginationScope(filterScope);

    setPageState(
      Math.min(
        10_000,

        Math.max(1, Math.trunc(value)),
      ),
    );
  };

  const setLimit = (value: number) => {
    if (!CUSTOMER_PAGE_SIZES.some((size) => size === value)) {
      return;
    }

    setLimitState(value);

    setPageState(1);
  };

  const resetFilters = () => {
    setSearch("");

    setAppliedSearch(undefined);

    setPageState(1);

    setLimitState(CUSTOMERS_CONFIG.DEFAULT_LIMIT);

    setSortBy(DEFAULT_CUSTOMER_QUERY.sortBy);

    setSortOrder(DEFAULT_CUSTOMER_QUERY.sortOrder);

    routeFilters.clearRouteFilters();
  };

  const hasActiveFilters = Boolean(
    search.trim() || queueId || serviceId || status,
  );

  const hasInvalidRouteFilters =
    routeFilters.hasInvalidResourceFilters || routeFilters.hasInvalidStatus;

  return {
    query,

    search,

    setSearch,

    setStatus,

    setQueueId,

    setServiceId,

    setSort,

    setPage,

    setLimit,

    resetFilters,

    hasActiveFilters,

    hasInvalidRouteFilters,
  };
};
