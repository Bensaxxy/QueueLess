import { Schema, model, Types } from "mongoose";

import { NOTIFICATION_RECIPIENT_TYPES } from "./notifications.constants";
import type { NotificationPreferenceRecord } from "./notifications.types";

const notificationPreferenceSchema = new Schema<NotificationPreferenceRecord>(
  {
    recipientType: { type: String, enum: NOTIFICATION_RECIPIENT_TYPES, required: true },
    recipientKey: { type: String, required: true, trim: true, maxlength: 80 },
    recipientUserId: { type: Schema.Types.ObjectId, ref: "User" },
    recipientTicketId: { type: Schema.Types.ObjectId, ref: "Ticket" },
    channels: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      push: { type: Boolean, default: false },
    },
    categories: {
      ticketLifecycle: { type: Boolean, default: true },
      turnApproaching: { type: Boolean, default: true },
      queueAvailability: { type: Boolean, default: true },
      businessOperations: { type: Boolean, default: true },
    },
    timezone: { type: String, trim: true, maxlength: 100 },
  },
  { timestamps: true, versionKey: false },
);

notificationPreferenceSchema.pre("validate", function validateRecipient() {
  const hasUser = this.recipientUserId instanceof Types.ObjectId;
  const hasTicket = this.recipientTicketId instanceof Types.ObjectId;
  const valid = this.recipientType === "business" ? hasUser && !hasTicket : hasTicket && !hasUser;
  if (!valid) this.invalidate("recipientType", "Notification preference recipient is invalid.");
});

notificationPreferenceSchema.index({ recipientKey: 1 }, { unique: true, name: "unique_notification_preferences_recipient" });

export const NotificationPreference = model<NotificationPreferenceRecord>("NotificationPreference", notificationPreferenceSchema);
