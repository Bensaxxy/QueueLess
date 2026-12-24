
import {
  getExecutionStorageKey,
  isValidExecutionScope,
  isStoredExecutionRequest,
  isExecutionRequestExpired,
} from "../utils/execution-sync.utils";

import type {
  ExecutionScope,
  StoredExecutionRequest,
  ExecutionRecoveryState,
} from "../types/execution-sync.types";

import type { ExecutionActionRequest } from "../types/execution-actions.types";
import { EXECUTION_SYNC_CONFIG } from "../constants/execution-sync.constants";

// --------------------------------------------------
// Read pending execution request
// --------------------------------------------------

export const readExecutionRequest = (
  scope: ExecutionScope,
): ExecutionRecoveryState => {
  if (!isValidExecutionScope(scope)) {
    return {
      status: "invalid",
    };
  }

  let rawValue: string | null;

  try {
    rawValue = window.localStorage.getItem(getExecutionStorageKey(scope));
  } catch {
    return {
      status: "unavailable",
    };
  }

  if (rawValue === null) {
    return {
      status: "empty",
    };
  }

  let parsedValue: unknown;

  try {
    parsedValue = JSON.parse(rawValue);
  } catch {
    return {
      status: "invalid",
    };
  }

  if (!isStoredExecutionRequest(parsedValue, scope)) {
    return {
      status: "invalid",
    };
  }

  if (isExecutionRequestExpired(parsedValue)) {
    return {
      status: "expired",

      record: parsedValue,
    };
  }

  return {
    status: "pending",

    record: parsedValue,
  };
};

// --------------------------------------------------
// Save execution request before network submission
// --------------------------------------------------

export const saveExecutionRequest = (
  scope: ExecutionScope,
  request: ExecutionActionRequest,
): StoredExecutionRequest => {
  const existing = readExecutionRequest(scope);

  if (existing.status !== "empty") {
    throw new Error(
      "An unresolved execution request already exists or request storage is unavailable.",
    );
  }

  const record: StoredExecutionRequest = {
    version: 1,

    businessId: scope.businessId,

    queueId: scope.queueId,

    createdAt: Date.now(),

    request,
  };

  if (!isStoredExecutionRequest(record, scope)) {
    throw new Error("Invalid execution recovery record.");
  }

  window.localStorage.setItem(
    getExecutionStorageKey(scope),
    JSON.stringify(record),
  );

  const verification = readExecutionRequest(scope);

  if (
    verification.status !== "pending" ||
    verification.record.request.payload.requestId !== request.payload.requestId
  ) {
    throw new Error("Unable to verify execution request storage.");
  }

  return record;
};

// --------------------------------------------------
// Clear a confirmed execution request
// --------------------------------------------------

export const clearExecutionRequest = (
  scope: ExecutionScope,
  requestId: string,
): boolean => {
  const existing = readExecutionRequest(scope);

  if (existing.status === "empty") {
    return true;
  }

  if (existing.status !== "pending" && existing.status !== "expired") {
    return false;
  }

  if (existing.record.request.payload.requestId !== requestId) {
    return false;
  }

  try {
    window.localStorage.removeItem(getExecutionStorageKey(scope));

    return readExecutionRequest(scope).status === "empty";
  } catch {
    return false;
  }
};

// --------------------------------------------------
// Publish synchronization event
// --------------------------------------------------

export const publishExecutionSyncEvent = (
  scope: ExecutionScope,
  type: "REQUEST_SAVED" | "REQUEST_RESOLVED" | "QUEUE_CHANGED",
): void => {
  if (typeof BroadcastChannel === "undefined") {
    return;
  }

  let channel: BroadcastChannel | null = null;

  try {
    channel = new BroadcastChannel(EXECUTION_SYNC_CONFIG.CHANNEL_NAME);

    channel.postMessage({
      type,

      businessId: scope.businessId,

      queueId: scope.queueId,

      timestamp: Date.now(),
    });
  } catch {
    // Storage events and polling remain
    // available as synchronization fallbacks.
  } finally {
    channel?.close();
  }
};
