import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useBusiness } from "../../business/hooks/useBusiness";

import { useAuthStore } from "../../auth/stores/auth.store";

import { scheduleBusinessCacheSync } from "../../../lib/synchronization/business-cache-sync";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import {
  createQueue,
  updateQueue,
  updateQueueStatus,
  updateQueueArchive,
} from "../services/queue.service";

import { QUEUE_QUERY_KEYS } from "../constants/queue.constants";

import type {
  Queue,
  QueueStatus,
  CreateQueuePayload,
  UpdateQueuePayload,
} from "../types/queue.types";

const useQueueCache = () => {
  const queryClient = useQueryClient();

  const businessQuery = useBusiness();

  const businessId = businessQuery.data?.id;

  const userId = useAuthStore((state) => state.user?.id);

  const synchronizeQueue = async (
    queue: Queue,
    event:
      | "queue.created"
      | "queue.updated"
      | "queue.status_changed"
      | "queue.archived"
      | "queue.restored",
  ): Promise<void> => {
    const authState = useAuthStore.getState();
    const session = captureSession();

    if (
      !businessId ||
      !userId ||
      !session ||
      session.identity.userId !== userId ||
      authState.status !== "authenticated" ||
      authState.user?.id !== userId ||
      queue.businessId !== businessId
    ) {
      return;
    }

    queryClient.setQueryData(
      QUEUE_QUERY_KEYS.detail(businessId, queue.id),
      queue,
    );

    await queryClient.invalidateQueries({
      queryKey: QUEUE_QUERY_KEYS.lists(businessId),
    });

    if (!isCurrentSession(session.identity)) {
      return;
    }

    scheduleBusinessCacheSync(queryClient, {
      businessId: queue.businessId,
      resourceId: queue.id,
      event,
      sessionIdentity: session.identity,
    });
  };

  return synchronizeQueue;
};

export const useCreateQueue = () => {
  const synchronizeQueue = useQueueCache();

  return useMutation({
    mutationFn: (payload: CreateQueuePayload) => createQueue(payload),

    onSuccess: (queue) => synchronizeQueue(queue, "queue.created"),

    retry: false,
  });
};

export const useUpdateQueue = () => {
  const synchronizeQueue = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      payload,
    }: {
      queueId: string;
      payload: UpdateQueuePayload;
    }) => updateQueue(queueId, payload),

    onSuccess: (queue) => synchronizeQueue(queue, "queue.updated"),

    retry: false,
  });
};

export const useUpdateQueueStatus = () => {
  const synchronizeQueue = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      status,
    }: {
      queueId: string;
      status: QueueStatus;
    }) => updateQueueStatus(queueId, status),

    onSuccess: (queue) => synchronizeQueue(queue, "queue.status_changed"),

    retry: false,
  });
};

export const useUpdateQueueArchive = () => {
  const synchronizeQueue = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      isArchived,
    }: {
      queueId: string;
      isArchived: boolean;
    }) => updateQueueArchive(queueId, isArchived),

    onSuccess: (queue) =>
      synchronizeQueue(
        queue,
        queue.isActive ? "queue.restored" : "queue.archived",
      ),

    retry: false,
  });
};
