import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useBusiness } from "../../business/hooks/useBusiness";

import { useAuthStore } from "../../auth/stores/auth.store";

import { scheduleBusinessCacheSync } from "../../../lib/synchronization/business-cache-sync";

import { invalidateBusinessResources } from "../../business/utils/business-resources-cache.utils";

import {
  captureSession,
  isCurrentSession,
} from "../../../lib/session/session-manager";

import type { SessionIdentity } from "../../../lib/session/session.types";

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

interface QueueMutationContext {
  businessId?: string;

  sessionIdentity?: SessionIdentity;
}

const useQueueCache = () => {
  const queryClient = useQueryClient();

  const businessQuery = useBusiness();

  const businessId = businessQuery.data?.id;

  const userId = useAuthStore((state) => state.user?.id);

  const captureMutationContext = (): QueueMutationContext => {
    return {
      businessId,
      sessionIdentity: captureSession()?.identity,
    };
  };

  const synchronizeQueue = async (
    queue: Queue,
    event:
      | "queue.created"
      | "queue.updated"
      | "queue.status_changed"
      | "queue.archived"
      | "queue.restored",
    context?: QueueMutationContext,
  ): Promise<void> => {
    const authState = useAuthStore.getState();
    const targetBusinessId = context?.businessId;
    const sessionIdentity = context?.sessionIdentity;

    if (
      !targetBusinessId ||
      !userId ||
      !sessionIdentity ||
      sessionIdentity.userId !== userId ||
      !isCurrentSession(sessionIdentity) ||
      authState.status !== "authenticated" ||
      authState.user?.id !== sessionIdentity.userId ||
      queue.businessId !== targetBusinessId
    ) {
      return;
    }

    queryClient.setQueryData(
      QUEUE_QUERY_KEYS.detail(targetBusinessId, queue.id),
      queue,
    );

    await queryClient.invalidateQueries({
      queryKey: QUEUE_QUERY_KEYS.lists(targetBusinessId),
    });

    if (!isCurrentSession(sessionIdentity)) {
      return;
    }

    await invalidateBusinessResources(queryClient, targetBusinessId, {
      refetchActive: true,
      sessionIdentity,
    });

    if (!isCurrentSession(sessionIdentity)) {
      return;
    }

    scheduleBusinessCacheSync(queryClient, {
      businessId: targetBusinessId,
      resourceId: queue.id,
      event,
      sessionIdentity,
    });
  };

  return {
    captureMutationContext,
    synchronizeQueue,
  };
};

export const useCreateQueue = () => {
  const { captureMutationContext, synchronizeQueue } = useQueueCache();

  return useMutation({
    mutationFn: (payload: CreateQueuePayload) => createQueue(payload),

    onMutate: captureMutationContext,

    onSuccess: (queue, _payload, context) =>
      synchronizeQueue(queue, "queue.created", context),

    retry: false,
  });
};

export const useUpdateQueue = () => {
  const { captureMutationContext, synchronizeQueue } = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      payload,
    }: {
      queueId: string;
      payload: UpdateQueuePayload;
    }) => updateQueue(queueId, payload),

    onMutate: captureMutationContext,

    onSuccess: (queue, _payload, context) =>
      synchronizeQueue(queue, "queue.updated", context),

    retry: false,
  });
};

export const useUpdateQueueStatus = () => {
  const { captureMutationContext, synchronizeQueue } = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      status,
    }: {
      queueId: string;
      status: QueueStatus;
    }) => updateQueueStatus(queueId, status),

    onMutate: captureMutationContext,

    onSuccess: (queue, _payload, context) =>
      synchronizeQueue(queue, "queue.status_changed", context),

    retry: false,
  });
};

export const useUpdateQueueArchive = () => {
  const { captureMutationContext, synchronizeQueue } = useQueueCache();

  return useMutation({
    mutationFn: ({
      queueId,
      isArchived,
    }: {
      queueId: string;
      isArchived: boolean;
    }) => updateQueueArchive(queueId, isArchived),

    onMutate: captureMutationContext,

    onSuccess: (queue, _payload, context) =>
      synchronizeQueue(
        queue,
        queue.isActive ? "queue.restored" : "queue.archived",
        context,
      ),

    retry: false,
  });
};
