import { useCallback } from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  synchronizeTicketLifecycle,
  synchronizeTicketExecution,
  scheduleTicketLifecycleSync,
  scheduleTicketExecutionSync,
} from "../lib/synchronization/ticket-cache-sync";

import type {
  TicketLifecycleSyncPayload,
  TicketExecutionSyncPayload,
  TicketSyncOptions,
  TicketSyncResult,
} from "../lib/synchronization/ticket-sync.types";

type LifecyclePayload = Omit<TicketLifecycleSyncPayload, "businessId">;

type ExecutionPayload = Omit<TicketExecutionSyncPayload, "businessId">;

export const useTicketCacheSync = (businessId: string | null | undefined) => {
  const queryClient = useQueryClient();

  const synchronizeLifecycle = useCallback(
    (
      payload: LifecyclePayload,
      options?: TicketSyncOptions,
    ): Promise<TicketSyncResult> => {
      if (!businessId) {
        return Promise.resolve({
          status: "unavailable",
          invalidatedQueries: 0,
        });
      }

      return synchronizeTicketLifecycle(
        queryClient,
        {
          ...payload,
          businessId,
        },
        options,
      );
    },
    [businessId, queryClient],
  );

  const synchronizeExecution = useCallback(
    (
      payload: ExecutionPayload,
      options?: TicketSyncOptions,
    ): Promise<TicketSyncResult> => {
      if (!businessId) {
        return Promise.resolve({
          status: "unavailable",
          invalidatedQueries: 0,
        });
      }

      return synchronizeTicketExecution(
        queryClient,
        {
          ...payload,
          businessId,
        },
        options,
      );
    },
    [businessId, queryClient],
  );

  const scheduleLifecycle = useCallback(
    (payload: LifecyclePayload, options?: TicketSyncOptions): void => {
      if (!businessId) {
        return;
      }

      scheduleTicketLifecycleSync(
        queryClient,
        {
          ...payload,
          businessId,
        },
        options,
      );
    },
    [businessId, queryClient],
  );

  const scheduleExecution = useCallback(
    (payload: ExecutionPayload, options?: TicketSyncOptions): void => {
      if (!businessId) {
        return;
      }

      scheduleTicketExecutionSync(
        queryClient,
        {
          ...payload,
          businessId,
        },
        options,
      );
    },
    [businessId, queryClient],
  );

  return {
    synchronizeLifecycle,

    synchronizeExecution,

    scheduleLifecycle,

    scheduleExecution,
  };
};
