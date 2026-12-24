import { useCallback } from "react";

import { useSearchParams } from "react-router-dom";

import { ROUTE_SEARCH_PARAMS } from "../../../routes/route.constants";

import type { QueueManagementTab } from "../../../routes/route.types";

const VALID_TABS = new Set<string>(["waiting", "active", "history", "all"]);

interface UseQueueManagementRouteTabOptions {
  isArchived: boolean;

  status: string;
}

export const useQueueManagementRouteTab = ({
  isArchived,

  status,
}: UseQueueManagementRouteTabOptions) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const isClosed = status.toUpperCase() === "CLOSED";

  const requestedTab = searchParams.get(ROUTE_SEARCH_PARAMS.TAB);

  const defaultTab: QueueManagementTab = isArchived
    ? "history"
    : isClosed
      ? "all"
      : "waiting";

  const activeTab: QueueManagementTab =
    requestedTab && VALID_TABS.has(requestedTab)
      ? (requestedTab as QueueManagementTab)
      : defaultTab;

  const setActiveTab = useCallback(
    (tab: QueueManagementTab) => {
      if (!VALID_TABS.has(tab)) {
        return;
      }

      const next = new URLSearchParams(searchParams);

      next.set(
        ROUTE_SEARCH_PARAMS.TAB,

        tab,
      );

      if (next.toString() === searchParams.toString()) {
        return;
      }

      setSearchParams(next, {
        replace: true,
      });
    },

    [searchParams, setSearchParams],
  );

  return {
    activeTab,

    setActiveTab,

    isReadOnly: isArchived || isClosed,
  };
};
