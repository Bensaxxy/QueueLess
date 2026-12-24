

import { isValidResourceId } from "./queue-execution.utils";

import type {
  ExecutionScope,
  ExecutionSyncEvent,
  StoredExecutionRequest,
} from "../types/execution-sync.types";

import type { ExecutionAction } from "../types/execution-actions.types";
import { EXECUTION_SYNC_CONFIG } from "../constants/execution-sync.constants";

const VALID_ACTIONS: readonly ExecutionAction[] = [
  "CALL_NEXT",
  "START_SERVICE",
  "COMPLETE_SERVICE",
  "SKIP_CUSTOMER",
  "CANCEL_TICKET",
  "REQUEUE_CUSTOMER",
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const isValidExecutionScope = (scope: ExecutionScope): boolean => {
  return (
    isValidResourceId(scope.businessId) && isValidResourceId(scope.queueId)
  );
};

export const getExecutionStorageKey = (scope: ExecutionScope): string => {
  return [
    EXECUTION_SYNC_CONFIG.STORAGE_PREFIX,
    scope.businessId,
    scope.queueId,
  ].join(":");
};

export const getExecutionLockName = (scope: ExecutionScope): string => {
  return [
    EXECUTION_SYNC_CONFIG.LOCK_PREFIX,
    scope.businessId,
    scope.queueId,
  ].join(":");
};

export const isStoredExecutionRequest = (
  value: unknown,
  scope: ExecutionScope,
): value is StoredExecutionRequest => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<StoredExecutionRequest>;

  if (
    record.version !== EXECUTION_SYNC_CONFIG.STORAGE_VERSION ||
    record.businessId !== scope.businessId ||
    record.queueId !== scope.queueId ||
    typeof record.createdAt !== "number" ||
    !Number.isSafeInteger(record.createdAt) ||
    record.createdAt <= 0 ||
    record.createdAt >
      Date.now() + EXECUTION_SYNC_CONFIG.FUTURE_TIMESTAMP_TOLERANCE_MS
  ) {
    return false;
  }

  const request = record.request;

  if (
    !request ||
    typeof request !== "object" ||
    request.queueId !== scope.queueId ||
    !VALID_ACTIONS.includes(request.action)
  ) {
    return false;
  }

  if (request.action === "CALL_NEXT") {
    if (request.ticketId !== null) {
      return false;
    }
  } else if (
    typeof request.ticketId !== "string" ||
    !isValidResourceId(request.ticketId)
  ) {
    return false;
  }

  const payload = request.payload;

  if (
    !payload ||
    typeof payload.requestId !== "string" ||
    !UUID_PATTERN.test(payload.requestId) ||
    !Number.isSafeInteger(payload.expectedRevision) ||
    payload.expectedRevision < 0
  ) {
    return false;
  }

  return true;
};

export const isExecutionRequestExpired = (
  record: StoredExecutionRequest,
  now = Date.now(),
): boolean => {
  return now - record.createdAt >= EXECUTION_SYNC_CONFIG.MAX_RECOVERY_AGE_MS;
};

export const isExecutionSyncEvent = (
  value: unknown,
): value is ExecutionSyncEvent => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const event = value as Partial<ExecutionSyncEvent>;

  return (
    (event.type === "REQUEST_SAVED" ||
      event.type === "REQUEST_RESOLVED" ||
      event.type === "QUEUE_CHANGED") &&
    typeof event.businessId === "string" &&
    typeof event.queueId === "string" &&
    isValidResourceId(event.businessId) &&
    isValidResourceId(event.queueId) &&
    typeof event.timestamp === "number" &&
    Number.isFinite(event.timestamp)
  );
};

export const isMatchingExecutionScope = (
  first: ExecutionScope,
  second: ExecutionScope,
): boolean => {
  return (
    first.businessId === second.businessId && first.queueId === second.queueId
  );
};
