import { useCallback, useMemo } from "react";

import { useSearchParams } from "react-router-dom";

import { ROUTE_SEARCH_PARAMS } from "../routes/route.constants";

import { normalizeRouteResourceId } from "../routes/route.utils";

import { CUSTOMER_STATUS_OPTIONS } from "../features/customers/constants/customers.constants";

import type { CustomerTicketStatus } from "../features/customers/types/customers.types";

import type { CustomerRouteFilters } from "../routes/route.types";

const VALID_CUSTOMER_STATUSES = new Set<string>(
  CUSTOMER_STATUS_OPTIONS.map((option) => option.value),
);

const normalizeCustomerStatus = (
  value: string | null,
): CustomerTicketStatus | null => {
  if (!value) {
    return null;
  }

  const normalized = value.toUpperCase();

  if (!VALID_CUSTOMER_STATUSES.has(normalized)) {
    return null;
  }

  return normalized as CustomerTicketStatus;
};

export const useResourceRouteFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      queueId: normalizeRouteResourceId(
        searchParams.get(ROUTE_SEARCH_PARAMS.QUEUE_ID),
      ),

      serviceId: normalizeRouteResourceId(
        searchParams.get(ROUTE_SEARCH_PARAMS.SERVICE_ID),
      ),

      status: normalizeCustomerStatus(
        searchParams.get(ROUTE_SEARCH_PARAMS.STATUS),
      ),
    }),

    [searchParams],
  );

  const hasResourceFilters = Boolean(filters.queueId || filters.serviceId);

  const hasInvalidResourceFilters = Boolean(
    (searchParams.has(ROUTE_SEARCH_PARAMS.QUEUE_ID) && !filters.queueId) ||
    (searchParams.has(ROUTE_SEARCH_PARAMS.SERVICE_ID) && !filters.serviceId),
  );

  const hasInvalidStatus =
    searchParams.has(ROUTE_SEARCH_PARAMS.STATUS) && !filters.status;

  const updateRouteFilters = useCallback(
    (
      nextFilters: CustomerRouteFilters,

      options: {
        replace?: boolean;
      } = {},
    ) => {
      const next = new URLSearchParams(searchParams);

      const values = {
        [ROUTE_SEARCH_PARAMS.QUEUE_ID]: normalizeRouteResourceId(
          nextFilters.queueId,
        ),

        [ROUTE_SEARCH_PARAMS.SERVICE_ID]: normalizeRouteResourceId(
          nextFilters.serviceId,
        ),

        [ROUTE_SEARCH_PARAMS.STATUS]: normalizeCustomerStatus(
          nextFilters.status ?? null,
        ),
      };

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
      });

      if (next.toString() === searchParams.toString()) {
        return;
      }

      setSearchParams(next, {
        replace: options.replace ?? true,
      });
    },

    [searchParams, setSearchParams],
  );

  const clearRouteFilters = useCallback(() => {
    updateRouteFilters({});
  }, [updateRouteFilters]);

  return {
    filters,

    hasResourceFilters,

    hasInvalidResourceFilters,

    hasInvalidStatus,

    updateRouteFilters,

    clearRouteFilters,
  };
};
