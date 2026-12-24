import {
  useEffect,
  useState,
} from "react";

import {
  CUSTOMERS_CONFIG,
  DEFAULT_CUSTOMER_QUERY,
} from "../constants/customers.constants";

import type {
  CustomerListQuery,
  CustomerTicketStatus,
  CustomerSortField,
  CustomerSortOrder,
} from "../types/customers.types";

export const useCustomerFilters = () => {
  const [search, setSearch] =
    useState("");

  const [query, setQuery] =
    useState<CustomerListQuery>({
      ...DEFAULT_CUSTOMER_QUERY,
    });

  useEffect(() => {
    const timeout = window.setTimeout(
      () => {
        const normalizedSearch =
          search.trim() || undefined;

        setQuery((previous) => {
          if (
            previous.search ===
            normalizedSearch
          ) {
            return previous;
          }

          return {
            ...previous,

            search: normalizedSearch,

            page: 1,
          };
        });
      },

      CUSTOMERS_CONFIG.SEARCH_DEBOUNCE_MS,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search]);

  const setStatus = (
    status?: CustomerTicketStatus,
  ) => {
    setQuery((previous) => ({
      ...previous,

      status,

      page: 1,
    }));
  };

  const setQueueId = (
    queueId?: string,
  ) => {
    setQuery((previous) => ({
      ...previous,

      queueId,

      page: 1,
    }));
  };

  const setServiceId = (
    serviceId?: string,
  ) => {
    setQuery((previous) => ({
      ...previous,

      serviceId,

      page: 1,
    }));
  };

  const setSort = (
    sortBy: CustomerSortField,

    sortOrder: CustomerSortOrder,
  ) => {
    setQuery((previous) => ({
      ...previous,

      sortBy,

      sortOrder,

      page: 1,
    }));
  };

  const setPage = (
    page: number,
  ) => {
    setQuery((previous) => ({
      ...previous,

      page: Math.max(1, page),
    }));
  };

  const setLimit = (
    limit: number,
  ) => {
    setQuery((previous) => ({
      ...previous,

      limit,

      page: 1,
    }));
  };

  const resetFilters = () => {
    setSearch("");

    setQuery({
      ...DEFAULT_CUSTOMER_QUERY,
    });
  };

  const hasActiveFilters = Boolean(
    search.trim() ||
    query.status ||
    query.queueId ||
    query.serviceId,
  );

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
  };
};