import { useCallback, useEffect } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { EXECUTION_QUERY_KEYS } from "../constants/queue-execution.constants";

import { CUSTOMER_RECORDS_QUERY_KEYS } from "../constants/customer-records.constants";

import { QUEUE_QUERY_KEYS } from "../../queues/constants/queue.constants";

import { EXECUTION_SYNC_CONFIG } from "../constants/execution-sync.constants";

import {
  getExecutionStorageKey,
  isExecutionSyncEvent,
  isMatchingExecutionScope,
  isValidExecutionScope,
} from "../utils/execution-sync.utils";

interface UseQueueExecutionSyncOptions {
  businessId: string;

  queueId: string;

  enabled?: boolean;

  onRecoveryChanged?: () => void;
}

export const useQueueExecutionSync = ({
  businessId,
  queueId,
  enabled = true,
  onRecoveryChanged,
}: UseQueueExecutionSyncOptions) => {
  const queryClient = useQueryClient();

  const synchronizeQueue = useCallback(async (): Promise<void> => {
    const scope = {
      businessId,

      queueId,
    };

    if (!enabled || !isValidExecutionScope(scope)) {
      return;
    }

    const executionKey = EXECUTION_QUERY_KEYS.queue(businessId, queueId);

    const recordsKey = CUSTOMER_RECORDS_QUERY_KEYS.queue(businessId, queueId);

    const businessQueuesKey = QUEUE_QUERY_KEYS.business(businessId);

    // Cancel requests that may have started
    // before the latest execution operation.

    await Promise.all([
      queryClient.cancelQueries({
        queryKey: executionKey,
      }),

      queryClient.cancelQueries({
        queryKey: recordsKey,
      }),

      queryClient.cancelQueries({
        queryKey: businessQueuesKey,
      }),
    ]);

    // Retrieve authoritative server state.

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: executionKey,

        refetchType: "active",
      }),

      queryClient.invalidateQueries({
        queryKey: recordsKey,

        refetchType: "active",
      }),

      queryClient.invalidateQueries({
        queryKey: businessQueuesKey,

        refetchType: "active",
      }),
    ]);
  }, [businessId, queueId, enabled, queryClient]);

  useEffect(() => {
    const scope = {
      businessId,

      queueId,
    };

    if (!enabled || !isValidExecutionScope(scope)) {
      return;
    }

    const storageKey = getExecutionStorageKey(scope);

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) {
        return;
      }

      onRecoveryChanged?.();

      if (navigator.onLine && event.newValue === null) {
        void synchronizeQueue();
      }
    };

    const handleOnline = () => {
      onRecoveryChanged?.();

      void synchronizeQueue();
    };

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      onRecoveryChanged?.();

      if (navigator.onLine) {
        void synchronizeQueue();
      }
    };

    let channel: BroadcastChannel | null = null;

    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel(EXECUTION_SYNC_CONFIG.CHANNEL_NAME);

        channel.onmessage = (event: MessageEvent<unknown>) => {
          if (
            !isExecutionSyncEvent(event.data) ||
            !isMatchingExecutionScope(scope, event.data)
          ) {
            return;
          }

          onRecoveryChanged?.();

          if (navigator.onLine && event.data.type === "QUEUE_CHANGED") {
            void synchronizeQueue();
          }
        };
      }
    } catch {
      channel?.close();

      channel = null;
    }

    window.addEventListener("storage", handleStorage);

    window.addEventListener("online", handleOnline);

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      channel?.close();

      window.removeEventListener("storage", handleStorage);

      window.removeEventListener("online", handleOnline);

      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [businessId, queueId, enabled, onRecoveryChanged, synchronizeQueue]);

  return {
    synchronizeQueue,
  };
};
