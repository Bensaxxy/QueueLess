import { Schema, model } from "mongoose";

import { NOTIFICATION_CHANNELS } from "./notifications.constants";
import type { NotificationDeliveryRecord } from "./notifications.types";

const notificationDeliverySchema = new Schema<NotificationDeliveryRecord>(
  {
    notificationId: { type: Schema.Types.ObjectId, ref: "Notification", required: true, immutable: true },
    recipientKey: { type: String, required: true, trim: true, maxlength: 80, immutable: true },
    channel: { type: String, enum: NOTIFICATION_CHANNELS, required: true, immutable: true },
    status: { type: String, enum: ["pending", "processing", "sent", "failed", "cancelled", "skipped"], default: "pending", required: true },
    attemptCount: { type: Number, min: 0, default: 0, required: true },
    nextAttemptAt: { type: Date, required: true },
    leaseUntil: { type: Date, default: null },
    lastAttemptAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    providerMessageId: { type: String, maxlength: 200, default: null },
    failureCode: { type: String, maxlength: 120, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false },
);

notificationDeliverySchema.index({ notificationId: 1, channel: 1 }, { unique: true, name: "unique_notification_channel_delivery" });
notificationDeliverySchema.index({ status: 1, nextAttemptAt: 1, leaseUntil: 1, createdAt: 1 }, { name: "notification_delivery_jobs_due" });
notificationDeliverySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "notification_delivery_expiration" });

export const NotificationDelivery = model<NotificationDeliveryRecord>("NotificationDelivery", notificationDeliverySchema);
