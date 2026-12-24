import { useCallback } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { synchronizeBusinessCache } from "../lib/synchronization/business-cache-sync";

import type {
  BusinessSyncEvent,
  BusinessSyncOptions,
  BusinessSyncResult,
} from "../lib/synchronization/business-sync.types";

export const useBusinessCacheSync = (businessId: string | null | undefined) => {
  const queryClient = useQueryClient();

  const synchronize = useCallback(
    async (
      event: BusinessSyncEvent,
      resourceId?: string,
      options?: BusinessSyncOptions,
    ): Promise<BusinessSyncResult> => {
      if (!businessId) {
        return {
          synchronized: false,
          invalidatedQueries: 0,
          refreshDeferred: false,
        };
      }

      return synchronizeBusinessCache(
        queryClient,
        {
          businessId,
          event,
          resourceId,
        },
        options,
      );
    },
    [businessId, queryClient],
  );

  return {
    synchronize,
  };
};
