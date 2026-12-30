import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { EXECUTION_QUERY_KEYS } from "../constants/queue-execution.constants";
import { useRealtimeConnection } from "../../../providers/RealtimeProvider";

export const useQueueRealtime = (queueId: string, businessId: string): void => {
  const { socket, isReady } = useRealtimeConnection();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !isReady || !queueId || !businessId) return;
    const syncQueue = (event?: {
      version?: number;
      data?: { queueId?: string };
    }) => {
      if (event && (event.version !== 1 || event.data?.queueId !== queueId))
        return;
      void queryClient.invalidateQueries({
        queryKey: EXECUTION_QUERY_KEYS.queue(businessId, queueId),
      });
    };
    const onQueueChanged = (event: {
      version: number;
      data: { queueId: string };
    }) => syncQueue(event);
    socket.on("queue:changed", onQueueChanged);
    socket.emit("room:subscribe", { scope: "queue_management", queueId });
    syncQueue();
    return () => {
      socket.off("queue:changed", onQueueChanged);
      socket.emit("room:unsubscribe", { scope: "queue_management", queueId });
    };
  }, [businessId, isReady, queryClient, queueId, socket]);
};
