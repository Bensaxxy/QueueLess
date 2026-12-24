import type { ExecutionActionRequest } from "./execution-actions.types";

export interface ExecutionScope {
  businessId: string;

  queueId: string;
}

export interface StoredExecutionRequest {
  version: 1;

  businessId: string;

  queueId: string;

  createdAt: number;

  request: ExecutionActionRequest;
}

export type ExecutionRecoveryState =
  | {
      status: "empty";
    }
  | {
      status: "pending";

      record: StoredExecutionRequest;
    }
  | {
      status: "expired";

      record: StoredExecutionRequest;
    }
  | {
      status: "invalid";
    }
  | {
      status: "unavailable";
    };

export type ExecutionSyncEventType =
  | "REQUEST_SAVED"
  | "REQUEST_RESOLVED"
  | "QUEUE_CHANGED";

export interface ExecutionSyncEvent {
  type: ExecutionSyncEventType;

  businessId: string;

  queueId: string;

  timestamp: number;
}
