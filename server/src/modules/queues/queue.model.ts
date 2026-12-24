import { Schema, model, Types, type HydratedDocument } from "mongoose";

import { QueueStatus } from "../../types/enums";

import { QUEUE_CONFIG } from "./queue.constants";

export interface IQueue {
  businessId: Types.ObjectId;

  name: string;

  slug: string;

  description?: string | null;

  serviceIds: Types.ObjectId[];

  ticketPrefix: string;

  status: QueueStatus;

  maxCapacity: number | null;

  nextTicketNumber: number;

  activeTicketCount: number;

  executionRevision: number;

  isActive: boolean;

  createdAt: Date;

  updatedAt: Date;
}

export type QueueDocument = HydratedDocument<IQueue>;

const queueSchema = new Schema<IQueue>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      immutable: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: QUEUE_CONFIG.MIN_NAME_LENGTH,
      maxlength: QUEUE_CONFIG.MAX_NAME_LENGTH,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      immutable: true,
      maxlength: QUEUE_CONFIG.MAX_SLUG_LENGTH,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    description: {
      type: String,
      trim: true,
      maxlength: QUEUE_CONFIG.MAX_DESCRIPTION_LENGTH,
      default: null,
    },

    serviceIds: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Service",
        },
      ],

      default: [],

      validate: {
        validator: (values: Types.ObjectId[]) =>
          values.length <= QUEUE_CONFIG.MAX_ASSIGNED_SERVICES &&
          new Set(values.map((value) => value.toString())).size ===
            values.length,

        message: "Invalid queue service assignments.",
      },
    },

    ticketPrefix: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      default: QUEUE_CONFIG.DEFAULT_TICKET_PREFIX,
      maxlength: QUEUE_CONFIG.MAX_TICKET_PREFIX_LENGTH,
      match: /^[A-Z]{1,5}$/,
    },

    status: {
      type: String,
      enum: Object.values(QueueStatus),
      default: QueueStatus.CLOSED,
      required: true,
    },

    maxCapacity: {
      type: Number,
      default: null,
      min: QUEUE_CONFIG.MIN_CAPACITY,
      max: QUEUE_CONFIG.MAX_CAPACITY,

      validate: {
        validator: (value: number | null) =>
          value === null || Number.isInteger(value),

        message: "Queue capacity must be an integer.",
      },
    },

    nextTicketNumber: {
      type: Number,
      default: 1,
      required: true,
      min: 1,

      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid next ticket number.",
      },
    },

    activeTicketCount: {
      type: Number,
      default: 0,
      required: true,
      min: 0,

      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid active ticket count.",
      },
    },

    executionRevision: {
      type: Number,
      default: 0,
      required: true,
      min: 0,

      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid queue execution revision.",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },

  {
    timestamps: true,
    versionKey: false,
    collection: "queues",

    toJSON: {
      transform: (_document, result) => {
        const response = result as unknown as Record<string, unknown>;

        response.id = String(response._id);

        delete response._id;
        delete response.nextTicketNumber;
        delete response.executionRevision;

        return response;
      },
    },
  },
);

queueSchema.index(
  {
    businessId: 1,
    slug: 1,
  },
  {
    unique: true,
  },
);

queueSchema.index({
  businessId: 1,
  status: 1,
});

queueSchema.index({
  businessId: 1,
  isActive: 1,
  createdAt: -1,
});

export const Queue = model<IQueue>("Queue", queueSchema);
