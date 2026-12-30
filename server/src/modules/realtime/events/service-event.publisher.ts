import { randomUUID } from "node:crypto";
import { Queue } from "../../queues/queue.model";
import { realtimeRoomNames } from "../rooms/realtime-room.names";
import { REALTIME_DOMAIN_EVENTS } from "./realtime-event.constants";
import { createRealtimeEvent } from "./realtime-event.factory";
import { publishBusinessChanged, publishRealtimeEvent } from "./realtime-event.publisher";
import { serviceEventInputSchema } from "./realtime-event.validation";
import type { CustomerQueueChangedData, RealtimePublishResult, ServiceEventInput } from "./realtime-event.types";

export const publishServiceChanged = async (input: ServiceEventInput): Promise<RealtimePublishResult> => {
  const parsed = serviceEventInputSchema.safeParse(input);
  if (!parsed.success) return { status: "failed", eventId: null, targetCount: 0 };
  const data = parsed.data;
  const operationId = data.requestId ?? randomUUID();
  const result = publishBusinessChanged(
    { businessId: data.businessId, resourceType: "service", resourceId: data.serviceId, action: data.action, ...(data.requestId ? { requestId: data.requestId } : {}) },
    `business:service:${operationId}`,
  );
  try {
    const affectedQueues = await Queue.find({ businessId: data.businessId, serviceIds: data.serviceId }).select("_id").lean();
    for (const queue of affectedQueues) {
      const queueId = queue._id.toString();
      publishRealtimeEvent(
        REALTIME_DOMAIN_EVENTS.CUSTOMER_QUEUE_CHANGED,
        [realtimeRoomNames.customerQueue(queueId)],
        createRealtimeEvent({ queueId, reason: "queue_updated" } satisfies CustomerQueueChangedData),
        `customerQueue:service:${operationId}:${queueId}`,
      );
    }
  } catch {
    // A cache refresh notification cannot fail a committed service mutation.
  }
  return result;
};
