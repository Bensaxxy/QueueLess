import { Schema, model } from "mongoose";

import { NOTIFICATION_OUTBOX_EVENT_TYPES } from "./notifications.constants";
import type { NotificationOutboxRecord } from "./notifications.types";

const notificationOutboxSchema = new Schema<NotificationOutboxRecord>(
  {
    eventType: { type: String, enum: NOTIFICATION_OUTBOX_EVENT_TYPES, required: true, immutable: true },
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
    queueId: { type: Schema.Types.ObjectId, ref: "Queue", required: true, immutable: true },
    ticketId: { type: Schema.Types.ObjectId, ref: "Ticket", immutable: true },
    actorType: { type: String, enum: ["business", "customer"] },
    sourceEventId: { type: String, required: true, maxlength: 160, immutable: true },
    dedupeKey: { type: String, required: true, unique: true, maxlength: 300 },
    status: { type: String, enum: ["pending", "processing", "processed", "failed"], default: "pending", required: true },
    attemptCount: { type: Number, min: 0, default: 0, required: true },
    nextAttemptAt: { type: Date, required: true },
    leaseUntil: { type: Date, default: null },
    processedAt: { type: Date, default: null },
    failureCode: { type: String, maxlength: 120, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false },
);

notificationOutboxSchema.index({ status: 1, nextAttemptAt: 1, leaseUntil: 1, createdAt: 1 }, { name: "notification_outbox_jobs_due" });
notificationOutboxSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "notification_outbox_expiration" });

export const NotificationOutbox = model<NotificationOutboxRecord>("NotificationOutbox", notificationOutboxSchema);
