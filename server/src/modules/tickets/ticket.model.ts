import { Schema, model, Types } from "mongoose";

import { TicketStatus } from "../../types/enums";

import { ANALYTICS_TICKET_INDEXES } from "../analytics/analytics-indexes.constants";

// --------------------------------------------------
// Ticket interface
// --------------------------------------------------

export interface ITicket {
  businessId: Types.ObjectId;

  queueId: Types.ObjectId;

  serviceId: Types.ObjectId;

  requestId?: string;

  requestFingerprint?: string;

  ticketNumber: number;

  ticketCode: string;

  customerName: string;

  customerEmail?: string;

  customerPhone?: string;

  accessTokenHash: string;

  serviceName?: string;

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

// --------------------------------------------------
// Ticket schema
// --------------------------------------------------

const ticketSchema = new Schema<ITicket>(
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

    serviceId: {
      type: Schema.Types.ObjectId,

      ref: "Service",

      required: true,

      immutable: true,
    },

    requestId: {
      type: String,

      immutable: true,

      select: false,
    },

    requestFingerprint: {
      type: String,

      immutable: true,

      select: false,
    },

    ticketNumber: {
      type: Number,

      required: true,

      immutable: true,

      min: 1,

      validate: Number.isSafeInteger,
    },

    ticketCode: {
      type: String,

      required: true,

      immutable: true,

      trim: true,
    },

    customerName: {
      type: String,

      required: true,

      trim: true,

      minlength: 2,

      maxlength: 100,
    },

    customerEmail: {
      type: String,

      trim: true,

      lowercase: true,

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

      immutable: true,
    },

    serviceName: {
      type: String,

      trim: true,

      maxlength: 100,

      immutable: true,
    },

    estimatedServiceDuration: {
      type: Number,

      required: true,

      min: 1,

      max: 1440,

      immutable: true,
    },

    status: {
      type: String,

      enum: Object.values(TicketStatus),

      default: TicketStatus.WAITING,

      required: true,
    },

    joinedAt: {
      type: Date,

      default: Date.now,

      required: true,

      immutable: true,
    },

    queuedAt: {
      type: Date,

      default: Date.now,

      required: true,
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

    toJSON: {
      transform: (_document, result) => {
        Reflect.deleteProperty(
          result,

          "accessTokenHash",
        );

        Reflect.deleteProperty(
          result,

          "requestId",
        );

        Reflect.deleteProperty(
          result,

          "requestFingerprint",
        );

        Reflect.deleteProperty(
          result,

          "__v",
        );

        return result;
      },
    },
  },
);

// --------------------------------------------------
// Unique ticket number per queue
// --------------------------------------------------

ticketSchema.index(
  {
    queueId: 1,

    ticketNumber: 1,
  },

  {
    unique: true,
  },
);

// --------------------------------------------------
// Public ticket creation idempotency
// --------------------------------------------------

ticketSchema.index(
  {
    queueId: 1,

    requestId: 1,
  },

  {
    unique: true,

    partialFilterExpression: {
      requestId: {
        $type: "string",
      },
    },
  },
);

// --------------------------------------------------
// FIFO queue execution
// --------------------------------------------------

ticketSchema.index({
  queueId: 1,

  status: 1,

  queuedAt: 1,

  ticketNumber: 1,
});

// --------------------------------------------------
// Business ticket history
// --------------------------------------------------

ticketSchema.index({
  businessId: 1,

  createdAt: -1,
});

// --------------------------------------------------
// Service ticket lookup
// --------------------------------------------------

ticketSchema.index({
  serviceId: 1,
});

// --------------------------------------------------
// Prevent multiple serving customers per queue
// --------------------------------------------------

ticketSchema.index(
  {
    queueId: 1,
  },

  {
    name: "unique_serving_ticket_per_queue",

    unique: true,

    partialFilterExpression: {
      status: {
        $in: [TicketStatus.CALLED, TicketStatus.IN_SERVICE],
      },
    },
  },
);

// --------------------------------------------------
// Analytics reporting indexes
// --------------------------------------------------

for (const index of ANALYTICS_TICKET_INDEXES) {
  ticketSchema.index(
    index.keys,

    {
      name: index.name,
    },
  );
}

// --------------------------------------------------
// Ticket model
// --------------------------------------------------

export const Ticket = model<ITicket>(
  "Ticket",

  ticketSchema,
);
