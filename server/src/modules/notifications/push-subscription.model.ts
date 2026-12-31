import { Schema, model, Types } from "mongoose";

import { NOTIFICATION_RECIPIENT_TYPES } from "./notifications.constants";

export interface PushSubscriptionRecord {
  recipientType: "business" | "customer";
  recipientKey: string;
  recipientUserId?: Types.ObjectId;
  recipientTicketId?: Types.ObjectId;
  businessId: Types.ObjectId;
  endpoint: string;
  endpointHash: string;
  keys: { p256dh: string; auth: string };
  expirationTime?: Date | null;
  userAgent?: string;
  isActive: boolean;
  lastSuccessAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const pushSubscriptionSchema = new Schema<PushSubscriptionRecord>(
  {
    recipientType: { type: String, enum: NOTIFICATION_RECIPIENT_TYPES, required: true },
    recipientKey: { type: String, required: true, trim: true, maxlength: 80 },
    recipientUserId: { type: Schema.Types.ObjectId, ref: "User" },
    recipientTicketId: { type: Schema.Types.ObjectId, ref: "Ticket" },
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
    endpoint: { type: String, required: true, select: false, maxlength: 4_096 },
    endpointHash: { type: String, required: true, select: false, maxlength: 64 },
    keys: {
      p256dh: { type: String, required: true, select: false, maxlength: 256 },
      auth: { type: String, required: true, select: false, maxlength: 128 },
    },
    expirationTime: { type: Date, default: null },
    userAgent: { type: String, maxlength: 300, select: false },
    isActive: { type: Boolean, default: true, required: true },
    lastSuccessAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

pushSubscriptionSchema.pre("validate", function validateRecipient() {
  const hasUser = this.recipientUserId instanceof Types.ObjectId;
  const hasTicket = this.recipientTicketId instanceof Types.ObjectId;
  const valid = this.recipientType === "business" ? hasUser && !hasTicket : hasTicket && !hasUser;
  if (!valid) this.invalidate("recipientType", "Push subscription recipient is invalid.");
});

pushSubscriptionSchema.index({ recipientKey: 1, endpointHash: 1 }, { unique: true, name: "unique_recipient_push_endpoint" });
pushSubscriptionSchema.index({ recipientKey: 1, isActive: 1 }, { name: "recipient_active_push_subscriptions" });

export const PushSubscription = model<PushSubscriptionRecord>("NotificationPushSubscription", pushSubscriptionSchema);
