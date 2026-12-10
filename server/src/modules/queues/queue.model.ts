import { Schema, model, Types } from "mongoose";

import { QueueStatus } from "../../types/enums";

export interface IQueue {
  businessId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  ticketPrefix: string;
  status: QueueStatus;
  maxCapacity: number | null;
  nextTicketNumber: number;
  activeTicketCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const queueSchema = new Schema<IQueue>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    ticketPrefix: {
      type: String,
      default: "A",
      uppercase: true,
      trim: true,
      match: /^[A-Z]{1,5}$/,
    },

    status: {
      type: String,
      enum: Object.values(QueueStatus),
      default: QueueStatus.CLOSED,
    },

    maxCapacity: {
      type: Number,
      default: null,
      min: 1,
      validate: {
        validator: (value: number | null) =>
          value === null || Number.isInteger(value),
        message: "Capacity must be a whole number",
      },
    },

    nextTicketNumber: {
      type: Number,
      default: 1,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid ticket number",
      },
    },

    activeTicketCount: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid active ticket count",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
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

export const Queue = model<IQueue>("Queue", queueSchema);
