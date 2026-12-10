import { Schema, model, Types } from "mongoose";

import { TicketStatus } from "../../types/enums";

export interface ITicket {
  businessId: Types.ObjectId;
  queueId: Types.ObjectId;
  serviceId: Types.ObjectId;

  ticketNumber: number;
  ticketCode: string;

  customerName: string;
  customerEmail?: string;
  customerPhone?: string;

  accessTokenHash: string;
  estimatedServiceDuration: number;

  status: TicketStatus;

  joinedAt: Date;
  queuedAt: Date;
  calledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  skippedAt?: Date;
  cancelledAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    queueId: {
      type: Schema.Types.ObjectId,
      ref: "Queue",
      required: true,
    },

    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    ticketNumber: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid ticket number",
      },
    },

    ticketCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    customerEmail: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    customerPhone: {
      type: String,
      trim: true,
      maxlength: 30,
    },

    accessTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    estimatedServiceDuration: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
      validate: {
        validator: Number.isInteger,
        message: "Duration must be a whole number",
      },
    },

    status: {
      type: String,
      enum: Object.values(TicketStatus),
      default: TicketStatus.WAITING,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    queuedAt: {
      type: Date,
      default: Date.now,
    },

    calledAt: {
      type: Date,
    },

    startedAt: {
      type: Date,
    },

    completedAt: {
      type: Date,
    },

    skippedAt: {
      type: Date,
    },

    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,

    toJSON: {
      transform: (_doc, ret) => {
        Reflect.deleteProperty(ret, "accessTokenHash");

        return ret;
      },
    },
  },
);

ticketSchema.index(
  {
    queueId: 1,
    ticketNumber: 1,
  },
  {
    unique: true,
  },
);

ticketSchema.index({
  queueId: 1,
  status: 1,
  queuedAt: 1,
  ticketNumber: 1,
});

ticketSchema.index({
  businessId: 1,
  createdAt: -1,
});

ticketSchema.index({
  serviceId: 1,
});

export const Ticket = model<ITicket>("Ticket", ticketSchema);
