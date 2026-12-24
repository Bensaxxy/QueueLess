import type { QueryClient } from "@tanstack/react-query";

import { CUSTOMER_QUERY_KEYS } from "../../features/customers/constants/customers.constants";

import {
  captureSession,
  isCurrentSession,
} from "../session/session-manager";

import { synchronizeBusinessCache } from "./business-cache-sync";

import {
  TICKET_SYNC_CONFIG,
  TICKET_EXECUTION_SYNC_EVENTS,
} from "./ticket-sync.constants";

import type {
  TicketLifecycleSyncPayload,
  TicketExecutionSyncPayload,
  TicketSyncOptions,
  TicketSyncResult,
} from "./ticket-sync.types";

const processedEvents = new Map<string, number>();

const pendingEvents = new Map<string, Promise<TicketSyncResult>>();

let synchronizationGeneration = 0;

const pruneProcessedEvents = (): void => {
  const now = Date.now();

  for (const [key, timestamp] of processedEvents) {
    if (now - timestamp >= TICKET_SYNC_CONFIG.DEDUPLICATION_TTL_MS) {
      processedEvents.delete(key);
    }
  }

  while (processedEvents.size > TICKET_SYNC_CONFIG.MAX_TRACKED_EVENTS) {
    const oldestKey = processedEvents.keys().next().value;

    if (oldestKey === undefined) {
      break;
    }

    processedEvents.delete(oldestKey);
  }
};

const createTicketEventKey = (
  payload: TicketLifecycleSyncPayload,
): string | null => {
  if (payload.requestId) {
    return JSON.stringify([
      payload.businessId,
      payload.queueId,
      payload.event,
      payload.requestId,
    ]);
  }

  if (
    typeof payload.executionRevision === "number" &&
    Number.isSafeInteger(payload.executionRevision) &&
    payload.executionRevision >= 0
  ) {
    return JSON.stringify([
      payload.businessId,
      payload.queueId,
      payload.event,
      payload.ticketId ?? "",
      payload.executionRevision,
    ]);
  }

  // Do not deduplicate events without a
  // reliable operation identifier.

  return null;
};

const hasProcessedEvent = (key: string): boolean => {
  const timestamp = processedEvents.get(key);

  if (timestamp === undefined) {
    return false;
  }

  if (Date.now() - timestamp >= TICKET_SYNC_CONFIG.DEDUPLICATION_TTL_MS) {
    processedEvents.delete(key);

    return false;
  }

  return true;
};

const markEventProcessed = (key: string): void => {
  processedEvents.set(key, Date.now());

  pruneProcessedEvents();
};

const executeTicketSynchronization = async (
  queryClient: QueryClient,
  payload: TicketLifecycleSyncPayload,
  options: TicketSyncOptions,
): Promise<TicketSyncResult> => {
  const session = captureSession();

  if (!session) {
    return {
      status: "unavailable",
      invalidatedQueries: 0,
    };
  }

  try {
    const customerQueryKey = CUSTOMER_QUERY_KEYS.business(
      payload.businessId,
    );

    await queryClient.cancelQueries({
      queryKey: customerQueryKey,
    });

    if (!isCurrentSession(session.identity)) {
      return {
        status: "unavailable",
        invalidatedQueries: 0,
      };
    }

    await queryClient.invalidateQueries({
      queryKey: customerQueryKey,
      refetchType: "none",
    });

    if (!isCurrentSession(session.identity)) {
      return {
        status: "unavailable",
        invalidatedQueries: 0,
      };
    }

    const result = await synchronizeBusinessCache(
      queryClient,
      {
        businessId: payload.businessId,

        event: payload.event,

        resourceId: payload.ticketId,

        sessionIdentity: session.identity,
      },
      {
        refetchActive: options.refetchActive ?? true,
      },
    );

    if (!result.synchronized) {
      return {
        status: "unavailable",
        invalidatedQueries: 0,
      };
    }

    return {
      status: result.refreshDeferred ? "deferred" : "synchronized",

      invalidatedQueries: result.invalidatedQueries,
    };
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[Ticket cache synchronization]", {
        event: payload.event,
        error,
      });
    }

    return {
      status: "failed",
      invalidatedQueries: 0,
    };
  }
};

export const synchronizeTicketLifecycle = async (
  queryClient: QueryClient,
  payload: TicketLifecycleSyncPayload,
  options: TicketSyncOptions = {},
): Promise<TicketSyncResult> => {
  if (!payload.businessId.trim() || !payload.queueId.trim()) {
    return {
      status: "unavailable",
      invalidatedQueries: 0,
    };
  }

  pruneProcessedEvents();

  const eventKey = createTicketEventKey(payload);

  if (!eventKey) {
    return executeTicketSynchronization(queryClient, payload, options);
  }

  const existingOperation = pendingEvents.get(eventKey);

  if (existingOperation) {
    return existingOperation;
  }

  if (hasProcessedEvent(eventKey)) {
    return {
      status: "duplicate",
      invalidatedQueries: 0,
    };
  }

  const generation = synchronizationGeneration;

  const operation = executeTicketSynchronization(queryClient, payload, options);

  pendingEvents.set(eventKey, operation);

  try {
    const result = await operation;

    if (
      generation === synchronizationGeneration &&
      (result.status === "synchronized" || result.status === "deferred")
    ) {
      markEventProcessed(eventKey);
    }

    return result;
  } finally {
    if (pendingEvents.get(eventKey) === operation) {
      pendingEvents.delete(eventKey);
    }
  }
};

export const synchronizeTicketExecution = (
  queryClient: QueryClient,
  payload: TicketExecutionSyncPayload,
  options: TicketSyncOptions = {},
): Promise<TicketSyncResult> => {
  const event = TICKET_EXECUTION_SYNC_EVENTS[payload.action];

  if (!event) {
    return Promise.resolve({
      status: "unavailable",
      invalidatedQueries: 0,
    });
  }

  return synchronizeTicketLifecycle(
    queryClient,
    {
      businessId: payload.businessId,

      queueId: payload.queueId,

      ticketId: payload.ticketId,

      event,

      source: "business-execution",

      requestId: payload.requestId,

      executionRevision: payload.executionRevision,

      replayed: payload.replayed,

      alreadyApplied: payload.alreadyApplied,
    },
    options,
  );
};

export const scheduleTicketLifecycleSync = (
  queryClient: QueryClient,
  payload: TicketLifecycleSyncPayload,
  options?: TicketSyncOptions,
): void => {
  void synchronizeTicketLifecycle(queryClient, payload, options).catch(
    (error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn("[Ticket lifecycle synchronization]", error);
      }
    },
  );
};

export const scheduleTicketExecutionSync = (
  queryClient: QueryClient,
  payload: TicketExecutionSyncPayload,
  options?: TicketSyncOptions,
): void => {
  void synchronizeTicketExecution(queryClient, payload, options).catch(
    (error: unknown) => {
      if (import.meta.env.DEV) {
        console.warn("[Ticket execution synchronization]", error);
      }
    },
  );
};

export const clearTicketSyncState = (): void => {
  synchronizationGeneration += 1;

  processedEvents.clear();

  pendingEvents.clear();
};
