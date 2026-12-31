import type { Types } from "mongoose";

import type {
  NotificationCategory,
  NotificationChannel,
  NotificationOutboxEventType,
  NotificationPriority,
  NotificationRecipientType,
  NotificationType,
} from "./notifications.constants";

export interface NotificationRecord {
  recipientType: NotificationRecipientType;
  recipientKey: string;
  recipientUserId?: Types.ObjectId;
  recipientTicketId?: Types.ObjectId;
  businessId: Types.ObjectId;
  queueId?: Types.ObjectId;
  ticketId?: Types.ObjectId;
  type: NotificationType;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  message: string;
  metadata: Record<string, string | number | boolean | null>;
  actionPath?: string;
  sourceEventId: string;
  dedupeKey: string;
  readAt?: Date | null;
  archivedAt?: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationPreferenceRecord {
  recipientType: NotificationRecipientType;
  recipientKey: string;
  recipientUserId?: Types.ObjectId;
  recipientTicketId?: Types.ObjectId;
  channels: {
    inApp: boolean;
    email: boolean;
    push: boolean;
  };
  categories: {
    ticketLifecycle: boolean;
    turnApproaching: boolean;
    queueAvailability: boolean;
    businessOperations: boolean;
  };
  timezone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationDeliveryRecord {
  notificationId: Types.ObjectId;
  recipientKey: string;
  channel: NotificationChannel;
  status: "pending" | "processing" | "sent" | "failed" | "cancelled" | "skipped";
  attemptCount: number;
  nextAttemptAt: Date;
  leaseUntil?: Date | null;
  lastAttemptAt?: Date | null;
  sentAt?: Date | null;
  providerMessageId?: string | null;
  failureCode?: string | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationOutboxRecord {
  eventType: NotificationOutboxEventType;
  businessId: Types.ObjectId;
  queueId: Types.ObjectId;
  ticketId?: Types.ObjectId;
  actorType?: "business" | "customer";
  sourceEventId: string;
  dedupeKey: string;
  status: "pending" | "processing" | "processed" | "failed";
  attemptCount: number;
  nextAttemptAt: Date;
  leaseUntil?: Date | null;
  processedAt?: Date | null;
  failureCode?: string | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationPageResult {
  notifications: NotificationRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
