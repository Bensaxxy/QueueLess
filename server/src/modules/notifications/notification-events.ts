import { randomUUID } from "node:crypto";
import type { ClientSession, Types } from "mongoose";

import { NOTIFICATION_CONFIG, type NotificationOutboxEventType } from "./notifications.constants";
import { NotificationOutbox } from "./notification-outbox.model";

export interface RecordNotificationEventInput {
  eventType: NotificationOutboxEventType;
  businessId: string | Types.ObjectId;
  queueId: string | Types.ObjectId;
  ticketId?: string | Types.ObjectId;
  actorType?: "business" | "customer";
  sourceEventId?: string;
}

export const recordNotificationEvent = async (
  input: RecordNotificationEventInput,
  session?: ClientSession,
): Promise<void> => {
  const sourceEventId = input.sourceEventId ?? randomUUID();
  const resourceId = input.ticketId?.toString() ?? input.queueId.toString();
  const dedupeKey = `${input.eventType}:${resourceId}:${sourceEventId}`;
  const now = new Date();
  await NotificationOutbox.updateOne(
    { dedupeKey },
    {
      $setOnInsert: {
        eventType: input.eventType,
        businessId: input.businessId,
        queueId: input.queueId,
        ...(input.ticketId ? { ticketId: input.ticketId } : {}),
        ...(input.actorType ? { actorType: input.actorType } : {}),
        sourceEventId,
        dedupeKey,
        status: "pending",
        attemptCount: 0,
        nextAttemptAt: now,
        leaseUntil: null,
        processedAt: null,
        failureCode: null,
        expiresAt: new Date(now.getTime() + NOTIFICATION_CONFIG.OUTBOX_RETENTION_DAYS * 86_400_000),
      },
    },
    { upsert: true, ...(session ? { session } : {}) },
  );
};
