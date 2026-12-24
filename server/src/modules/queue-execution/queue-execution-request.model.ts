import { Schema, model, Types } from "mongoose";

import { QUEUE_EXECUTION_CONFIG } from "./queue-execution.constants";

import type {
  QueueExecutionAction,
  QueueExecutionActionResponse,
} from "./queue-execution.types";

export interface IQueueExecutionRequest {
  businessId: Types.ObjectId;

  queueId: Types.ObjectId;

  actorId: Types.ObjectId;

  ticketId: Types.ObjectId | null;

  requestId: string;

  requestFingerprint: string;

  action: QueueExecutionAction;

  expectedRevision: number;

  response: QueueExecutionActionResponse;

  expiresAt: Date;

  createdAt: Date;

  updatedAt: Date;
}

const queueExecutionRequestSchema = new Schema<IQueueExecutionRequest>(
  {
    businessId: {
      type: Schema.Types.ObjectId,

      ref: "Business",

      required: true,

      immutable: true,
    },

    queueId: {
      type: Schema.Types.ObjectId,

      ref: "Queue",

      required: true,

      immutable: true,
    },

    actorId: {
      type: Schema.Types.ObjectId,

      ref: "User",

      required: true,

      immutable: true,
    },

    ticketId: {
      type: Schema.Types.ObjectId,

      ref: "Ticket",

      default: null,

      immutable: true,
    },

    requestId: {
      type: String,

      required: true,

      immutable: true,

      lowercase: true,

      maxlength: 36,
    },

    requestFingerprint: {
      type: String,

      required: true,

      immutable: true,

      select: false,

      match: /^[a-f0-9]{64}$/,
    },

    action: {
      type: String,

      required: true,

      immutable: true,

      enum: [
        "CALL_NEXT",

        "START_SERVICE",

        "COMPLETE_SERVICE",

        "SKIP_CUSTOMER",

        "CANCEL_TICKET",

        "REQUEUE_CUSTOMER",
      ],
    },

    expectedRevision: {
      type: Number,

      required: true,

      immutable: true,

      min: 0,

      validate: Number.isSafeInteger,
    },

    response: {
      type: Schema.Types.Mixed,

      required: true,

      immutable: true,

      select: false,
    },

    expiresAt: {
      type: Date,

      required: true,

      immutable: true,
    },
  },

  {
    timestamps: true,

    versionKey: false,

    collection: "queue_execution_requests",
  },
);

queueExecutionRequestSchema.index(
  {
    businessId: 1,

    queueId: 1,

    requestId: 1,
  },

  {
    unique: true,

    name: QUEUE_EXECUTION_CONFIG.IDEMPOTENCY_INDEX_NAME,
  },
);

queueExecutionRequestSchema.index(
  {
    expiresAt: 1,
  },

  {
    expireAfterSeconds: 0,

    name: "queue_execution_request_expiration",
  },
);

export const QueueExecutionRequest = model<IQueueExecutionRequest>(
  "QueueExecutionRequest",

  queueExecutionRequestSchema,
);
