import { Schema, model, Types } from "mongoose";

import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_PRIORITIES,
  NOTIFICATION_RECIPIENT_TYPES,
  NOTIFICATION_TYPES,
  NOTIFICATION_CONFIG,
} from "./notifications.constants";

import type { NotificationRecord } from "./notifications.types";

const notificationSchema = new Schema<NotificationRecord>(
  {
    recipientType: { type: String, enum: NOTIFICATION_RECIPIENT_TYPES, required: true },
    recipientKey: { type: String, required: true, trim: true, maxlength: 80 },
    recipientUserId: { type: Schema.Types.ObjectId, ref: "User" },
    recipientTicketId: { type: Schema.Types.ObjectId, ref: "Ticket" },
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
    queueId: { type: Schema.Types.ObjectId, ref: "Queue" },
    ticketId: { type: Schema.Types.ObjectId, ref: "Ticket" },
    type: { type: String, enum: Object.values(NOTIFICATION_TYPES), required: true },
    category: { type: String, enum: NOTIFICATION_CATEGORIES, required: true },
    priority: { type: String, enum: NOTIFICATION_PRIORITIES, required: true, default: "normal" },
    title: { type: String, required: true, trim: true, maxlength: NOTIFICATION_CONFIG.MAX_TITLE_LENGTH },
    message: { type: String, required: true, trim: true, maxlength: NOTIFICATION_CONFIG.MAX_MESSAGE_LENGTH },
    metadata: { type: Schema.Types.Mixed, default: {} },
    actionPath: { type: String, maxlength: 500 },
    sourceEventId: { type: String, required: true, maxlength: 160 },
    dedupeKey: { type: String, required: true, unique: true, maxlength: 300 },
    readAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false },
);

notificationSchema.pre("validate", function validateRecipient() {
  const hasUser = this.recipientUserId instanceof Types.ObjectId;
  const hasTicket = this.recipientTicketId instanceof Types.ObjectId;
  const valid = this.recipientType === "business" ? hasUser && !hasTicket : hasTicket && !hasUser;
  if (!valid) this.invalidate("recipientType", "Notification recipient identity is invalid.");
  if (this.actionPath && (!this.actionPath.startsWith("/") || this.actionPath.startsWith("//"))) {
    this.invalidate("actionPath", "Notification action path must be a safe internal path.");
  }
});

notificationSchema.index({ recipientKey: 1, createdAt: -1, _id: -1 }, { name: "recipient_notification_feed" });
notificationSchema.index({ recipientKey: 1, readAt: 1, archivedAt: 1, createdAt: -1 }, { name: "recipient_unread_notification_feed" });
notificationSchema.index({ businessId: 1, createdAt: -1 }, { name: "business_notification_history" });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "notification_expiration" });

export const Notification = model<NotificationRecord>("Notification", notificationSchema);
