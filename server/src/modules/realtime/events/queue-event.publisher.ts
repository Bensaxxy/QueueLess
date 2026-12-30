import { randomUUID } from "node:crypto";
import { realtimeRoomNames } from "../rooms/realtime-room.names";
import { REALTIME_DOMAIN_EVENTS } from "./realtime-event.constants";
import { createRealtimeEvent } from "./realtime-event.factory";
import { publishBusinessChanged, publishRealtimeEvent } from "./realtime-event.publisher";
import { queueEventInputSchema } from "./realtime-event.validation";
import type { CustomerQueueChangedData, QueueChangedData, QueueEventInput, RealtimePublishResult } from "./realtime-event.types";

export const publishQueueChanged = (input: QueueEventInput): RealtimePublishResult => {
  const parsed = queueEventInputSchema.safeParse(input);
  if (!parsed.success) return { status: "failed", eventId: null, targetCount: 0 };
  const data = parsed.data;
  const operationId = data.requestId ?? randomUUID();
  const result = publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.QUEUE_CHANGED,
    [realtimeRoomNames.queueManagement(data.queueId)],
    createRealtimeEvent<QueueChangedData>({
      businessId: data.businessId,
      queueId: data.queueId,
      action: data.action,
      ...(data.executionRevision === undefined ? {} : { executionRevision: data.executionRevision }),
    }),
    `queue:${operationId}`,
  );
  publishBusinessChanged({ businessId: data.businessId, resourceType: "queue", resourceId: data.queueId, action: data.action, queueId: data.queueId, ...(data.requestId ? { requestId: data.requestId } : {}) }, `business:queue:${operationId}`);
  publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.CUSTOMER_QUEUE_CHANGED,
    [realtimeRoomNames.customerQueue(data.queueId)],
    createRealtimeEvent({ queueId: data.queueId, reason: "availability_changed" } satisfies CustomerQueueChangedData),
    `customerQueue:${operationId}`,
  );
  return result;
};
