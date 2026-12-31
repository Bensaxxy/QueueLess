import { createHash, timingSafeEqual } from "node:crypto";
import { Types } from "mongoose";
import { env } from "../../config/env";

import { Business } from "../businesses/business.model";
import { Ticket } from "../tickets/ticket.model";
import { User } from "../users/user.model";
import { ApiError } from "../../utils/api-error";

import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NOTIFICATION_CONFIG,
  type NotificationCategory,
  type NotificationChannel,
  type NotificationType,
} from "./notifications.constants";
import { Notification } from "./notification.model";
import { NotificationPreference } from "./notification-preference.model";
import { NotificationDelivery } from "./notification-delivery.model";
import { PushSubscription } from "./push-subscription.model";
import type { NotificationPreferenceRecord, NotificationRecord } from "./notifications.types";
import { getOptionalRealtimeServer } from "../realtime/realtime.server";
import { realtimeRoomNames } from "../realtime/rooms/realtime-room.names";
import { REALTIME_EVENTS } from "../realtime/realtime.constants";

export interface NotificationIdentity {
  recipientType: "business" | "customer";
  recipientKey: string;
  recipientUserId?: Types.ObjectId;
  recipientTicketId?: Types.ObjectId;
  businessId: Types.ObjectId;
  hasEmail: boolean;
}

export interface NotificationListFilter {
  page: number;
  limit: number;
  status: "all" | "unread" | "read" | "archived";
  category?: NotificationCategory;
}

const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");

const equalHash = (first: string, second: string): boolean => {
  const firstBytes = Buffer.from(first, "hex");
  const secondBytes = Buffer.from(second, "hex");
  return firstBytes.length === secondBytes.length && timingSafeEqual(firstBytes, secondBytes);
};

export const resolveBusinessNotificationIdentity = async (userId: string): Promise<NotificationIdentity> => {
  if (!Types.ObjectId.isValid(userId)) throw new ApiError(401, "Authentication required.");
  const [business, user] = await Promise.all([
    Business.findOne({ ownerId: userId, isActive: true }).select("_id").lean(),
    User.findById(userId).select("_id email isActive isEmailVerified").lean(),
  ]);
  if (!business || !user || !user.isActive || !user.isEmailVerified) {
    throw new ApiError(403, "Business notification access is unavailable.");
  }
  return {
    recipientType: "business",
    recipientKey: `business:${user._id.toString()}`,
    recipientUserId: user._id,
    businessId: business._id,
    hasEmail: Boolean(user.email),
  };
};

export const resolveCustomerNotificationIdentity = async (
  ticketId: string,
  accessToken: string,
): Promise<NotificationIdentity> => {
  if (!Types.ObjectId.isValid(ticketId)) throw new ApiError(404, "Ticket not found.");
  const ticket = await Ticket.findById(ticketId)
    .select("_id businessId customerEmail +accessTokenHash")
    .lean();
  if (!ticket || !equalHash(ticket.accessTokenHash, hashToken(accessToken))) {
    throw new ApiError(404, "Ticket not found or the ticket credential is invalid.");
  }
  return {
    recipientType: "customer",
    recipientKey: `customer:${ticket._id.toString()}`,
    recipientTicketId: ticket._id,
    businessId: ticket.businessId,
    hasEmail: Boolean(ticket.customerEmail),
  };
};

const serializeNotification = (value: NotificationRecord & { _id: Types.ObjectId }) => ({
  id: value._id.toString(),
  type: value.type,
  category: value.category,
  priority: value.priority,
  title: value.title,
  message: value.message,
  metadata: value.metadata,
  actionPath: value.actionPath ?? null,
  readAt: value.readAt?.toISOString() ?? null,
  archivedAt: value.archivedAt?.toISOString() ?? null,
  createdAt: value.createdAt.toISOString(),
});

export const listNotifications = async (identity: NotificationIdentity, filter: NotificationListFilter) => {
  const query: Record<string, unknown> = { recipientKey: identity.recipientKey };
  if (filter.status === "unread") Object.assign(query, { readAt: null, archivedAt: null });
  else if (filter.status === "read") Object.assign(query, { readAt: { $ne: null }, archivedAt: null });
  else if (filter.status === "archived") Object.assign(query, { archivedAt: { $ne: null } });
  else Object.assign(query, { archivedAt: null });
  if (filter.category) query.category = filter.category;

  const [items, total] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip((filter.page - 1) * filter.limit)
      .limit(filter.limit)
      .lean(),
    Notification.countDocuments(query),
  ]);
  const totalPages = Math.ceil(total / filter.limit);
  return {
    notifications: items.map((item) => serializeNotification(item as NotificationRecord & { _id: Types.ObjectId })),
    pagination: {
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages,
      hasNextPage: filter.page < totalPages,
      hasPreviousPage: filter.page > 1,
    },
  };
};

export const countUnreadNotifications = (identity: NotificationIdentity): Promise<number> =>
  Notification.countDocuments({ recipientKey: identity.recipientKey, readAt: null, archivedAt: null });

export const setNotificationReadState = async (
  identity: NotificationIdentity,
  notificationId: string,
  read: boolean,
) => {
  if (!Types.ObjectId.isValid(notificationId)) throw new ApiError(404, "Notification not found.");
  const update = read ? { readAt: new Date() } : { readAt: null };
  const item = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientKey: identity.recipientKey, archivedAt: null },
    { $set: update },
    { new: true },
  ).lean();
  if (!item) throw new ApiError(404, "Notification not found.");
  return serializeNotification(item as NotificationRecord & { _id: Types.ObjectId });
};

export const markAllNotificationsRead = async (identity: NotificationIdentity): Promise<number> => {
  const result = await Notification.updateMany(
    { recipientKey: identity.recipientKey, readAt: null, archivedAt: null },
    { $set: { readAt: new Date() } },
  );
  return result.modifiedCount;
};

export const archiveNotification = async (identity: NotificationIdentity, notificationId: string) => {
  if (!Types.ObjectId.isValid(notificationId)) throw new ApiError(404, "Notification not found.");
  const item = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientKey: identity.recipientKey },
    { $set: { archivedAt: new Date() } },
    { new: true },
  ).lean();
  if (!item) throw new ApiError(404, "Notification not found.");
  return serializeNotification(item as NotificationRecord & { _id: Types.ObjectId });
};

const normalizePreferences = (identity: NotificationIdentity, value?: NotificationPreferenceRecord | null) => ({
  recipientType: identity.recipientType,
  channels: value?.channels ?? { ...DEFAULT_NOTIFICATION_PREFERENCES.channels },
  categories: value?.categories ?? { ...DEFAULT_NOTIFICATION_PREFERENCES.categories },
  timezone: value?.timezone ?? null,
  emailAvailable: identity.hasEmail,
});

export const getNotificationPreferences = async (identity: NotificationIdentity) => {
  const preference = await NotificationPreference.findOne({ recipientKey: identity.recipientKey }).lean();
  return normalizePreferences(identity, preference as NotificationPreferenceRecord | null);
};

export interface NotificationPreferenceUpdate {
  channels?: Partial<NotificationPreferenceRecord["channels"]>;
  categories?: Partial<NotificationPreferenceRecord["categories"]>;
  timezone?: string;
}

export const updateNotificationPreferences = async (
  identity: NotificationIdentity,
  update: NotificationPreferenceUpdate,
) => {
  const existing = await NotificationPreference.findOne({ recipientKey: identity.recipientKey }).lean();
  const current = normalizePreferences(identity, existing as NotificationPreferenceRecord | null);
  const channels = { ...current.channels, ...update.channels };
  if (channels.email && !identity.hasEmail) throw new ApiError(400, "Add an email address before enabling email notifications.");
  if (channels.push && !env.WEB_PUSH_ENABLED) throw new ApiError(400, "Browser push notifications are not configured on this server.");

  const preference = await NotificationPreference.findOneAndUpdate(
    { recipientKey: identity.recipientKey },
    {
      $setOnInsert: {
        recipientType: identity.recipientType,
        recipientKey: identity.recipientKey,
        ...(identity.recipientUserId ? { recipientUserId: identity.recipientUserId } : {}),
        ...(identity.recipientTicketId ? { recipientTicketId: identity.recipientTicketId } : {}),
        businessId: identity.businessId,
      },
      $set: {
        channels,
        categories: { ...current.categories, ...update.categories },
        ...(update.timezone ? { timezone: update.timezone } : {}),
      },
    },
    { upsert: true, new: true, runValidators: true },
  ).lean();
  return normalizePreferences(identity, preference as NotificationPreferenceRecord | null);
};

export const createPersistentNotification = async (input: {
  identity: NotificationIdentity;
  type: NotificationType;
  category: NotificationCategory;
  priority: "low" | "normal" | "high" | "urgent";
  title: string;
  message: string;
  metadata?: Record<string, string | number | boolean | null>;
  queueId?: string;
  ticketId?: string;
  actionPath?: string;
  sourceEventId: string;
  dedupeKey: string;
}) => {
  if (input.actionPath && (!input.actionPath.startsWith("/") || input.actionPath.startsWith("//"))) {
    throw new ApiError(400, "Notification action must be an internal application path.");
  }
  const now = new Date();
  const preference = await NotificationPreference.findOne({ recipientKey: input.identity.recipientKey }).lean();
  const normalizedPreference = normalizePreferences(input.identity, preference as NotificationPreferenceRecord | null);
  const categoryEnabled = input.type === "ticket.turn_approaching"
    ? normalizedPreference.categories.turnApproaching
    : input.category === "ticket_lifecycle"
    ? normalizedPreference.categories.ticketLifecycle
    : input.category === "queue_availability"
      ? normalizedPreference.categories.queueAvailability
      : input.category === "business_operations"
        ? normalizedPreference.categories.businessOperations
        : true;
  if (!categoryEnabled || (!normalizedPreference.channels.inApp && !normalizedPreference.channels.email && !normalizedPreference.channels.push)) return null;

  let notification;
  try {
    notification = await Notification.findOneAndUpdate(
      { dedupeKey: input.dedupeKey },
      {
        $setOnInsert: {
          recipientType: input.identity.recipientType,
          recipientKey: input.identity.recipientKey,
          ...(input.identity.recipientUserId ? { recipientUserId: input.identity.recipientUserId } : {}),
          ...(input.identity.recipientTicketId ? { recipientTicketId: input.identity.recipientTicketId } : {}),
          businessId: input.identity.businessId,
          ...(input.queueId && Types.ObjectId.isValid(input.queueId) ? { queueId: new Types.ObjectId(input.queueId) } : {}),
          ...(input.ticketId && Types.ObjectId.isValid(input.ticketId) ? { ticketId: new Types.ObjectId(input.ticketId) } : {}),
          type: input.type,
          category: input.category,
          priority: input.priority,
          title: input.title.slice(0, NOTIFICATION_CONFIG.MAX_TITLE_LENGTH),
          message: input.message.slice(0, NOTIFICATION_CONFIG.MAX_MESSAGE_LENGTH),
          metadata: input.metadata ?? {},
          ...(input.actionPath ? { actionPath: input.actionPath } : {}),
          sourceEventId: input.sourceEventId,
          dedupeKey: input.dedupeKey,
          readAt: null,
          archivedAt: null,
          expiresAt: new Date(now.getTime() + NOTIFICATION_CONFIG.RETENTION_DAYS * 86_400_000),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();
  } catch (error) {
    const mongoError = error as { code?: number };
    if (mongoError.code !== 11000) throw error;
    notification = await Notification.findOne({ dedupeKey: input.dedupeKey }).lean();
  }
  if (!notification) return null;

  if (normalizedPreference.channels.email || normalizedPreference.channels.push) {
    for (const channel of ["email", "push"] as const satisfies readonly NotificationChannel[]) {
      if (!normalizedPreference.channels[channel]) continue;
      await NotificationDelivery.updateOne(
        { notificationId: notification._id, channel },
        {
          $setOnInsert: {
            notificationId: notification._id,
            recipientKey: input.identity.recipientKey,
            channel,
            status: "pending",
            attemptCount: 0,
            nextAttemptAt: now,
            leaseUntil: null,
            lastAttemptAt: null,
            sentAt: null,
            providerMessageId: null,
            failureCode: null,
            expiresAt: new Date(now.getTime() + NOTIFICATION_CONFIG.DELIVERY_RETENTION_DAYS * 86_400_000),
          },
        },
        { upsert: true },
      );
    }
  }
  const serialized = serializeNotification(notification as NotificationRecord & { _id: Types.ObjectId });
  const io = getOptionalRealtimeServer();
  if (io) {
    const room = input.identity.recipientType === "business"
      ? realtimeRoomNames.notificationUser(input.identity.recipientUserId!.toString())
      : realtimeRoomNames.customerTicket(input.identity.recipientTicketId!.toString());
    io.to(room).emit(REALTIME_EVENTS.NOTIFICATION_CHANGED, {
      recipientType: input.identity.recipientType,
      recipientId: input.identity.recipientType === "business" ? input.identity.recipientUserId!.toString() : input.identity.recipientTicketId!.toString(),
      notificationId: serialized.id,
      occurredAt: new Date().toISOString(),
    });
  }
  return serialized;
};

export const notificationCategoryForType = (type: NotificationType): NotificationCategory => {
  if (type.startsWith("ticket.")) return "ticket_lifecycle";
  if (type.startsWith("queue.") && type !== "queue.capacity_approaching" && type !== "queue.capacity_reached") return "queue_availability";
  if (type.startsWith("queue.capacity") || type.startsWith("business.")) return "business_operations";
  return "system";
};

export const getNotificationDelivery = async (id: string) => NotificationDelivery.findById(id);

export const removePushSubscription = async (identity: NotificationIdentity, endpointHash: string): Promise<void> => {
  await PushSubscription.deleteOne({ recipientKey: identity.recipientKey, endpointHash });
};

export const getActivePushSubscriptions = (recipientKey: string) =>
  PushSubscription.find({ recipientKey, isActive: true, $or: [{ expirationTime: null }, { expirationTime: { $gt: new Date() } }] })
    .select("+endpoint +keys.p256dh +keys.auth")
    .limit(NOTIFICATION_CONFIG.MAX_LIMIT)
    .lean();

export const setPushSubscriptionSuccess = async (subscriptionId: Types.ObjectId): Promise<void> => {
  await PushSubscription.updateOne({ _id: subscriptionId }, { $set: { lastSuccessAt: new Date() } });
};

export const deactivatePushSubscription = async (subscriptionId: Types.ObjectId): Promise<void> => {
  await PushSubscription.updateOne({ _id: subscriptionId }, { $set: { isActive: false } });
};
