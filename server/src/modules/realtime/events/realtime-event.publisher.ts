import { getOptionalRealtimeServer } from "../realtime.server";
import { realtimeRoomNames } from "../rooms/realtime-room.names";
import { REALTIME_DOMAIN_EVENTS } from "./realtime-event.constants";
import { createRealtimeEvent } from "./realtime-event.factory";
import { isRealtimeDestinationPublished, markRealtimeDestinationPublished, releaseRealtimeDestination, reserveRealtimeDestination } from "./realtime-event.registry";
import type { BusinessChangedData, CustomerQueueChangedData, CustomerTicketChangedData, QueueChangedData, RealtimeEventEnvelope, RealtimePublishResult } from "./realtime-event.types";

type EventName = (typeof REALTIME_DOMAIN_EVENTS)[keyof typeof REALTIME_DOMAIN_EVENTS];

const unavailable = (): RealtimePublishResult => ({ status: "unavailable", eventId: null, targetCount: 0 });

export const publishRealtimeEvent = (
  eventName: EventName,
  rooms: string[],
  payload: RealtimeEventEnvelope<unknown>,
  operationKey: string,
): RealtimePublishResult => {
  const io = getOptionalRealtimeServer();
  if (!io) return unavailable();
  const destinations = [...new Set(rooms)];
  let targetCount = 0;
  let publishedNow = 0;
  let hadFailure = false;
  for (const room of destinations) {
    const key = `${operationKey}:${eventName}:${room}`;
    if (isRealtimeDestinationPublished(key)) {
      targetCount += 1;
      continue;
    }
    if (!reserveRealtimeDestination(key)) {
      hadFailure = true;
      continue;
    }
    try {
      if (eventName === REALTIME_DOMAIN_EVENTS.BUSINESS_CHANGED) {
        io.to(room).emit(eventName, payload as RealtimeEventEnvelope<BusinessChangedData>);
      } else if (eventName === REALTIME_DOMAIN_EVENTS.QUEUE_CHANGED) {
        io.to(room).emit(eventName, payload as RealtimeEventEnvelope<QueueChangedData>);
      } else if (eventName === REALTIME_DOMAIN_EVENTS.CUSTOMER_QUEUE_CHANGED) {
        io.to(room).emit(eventName, payload as RealtimeEventEnvelope<CustomerQueueChangedData>);
      } else {
        io.to(room).emit(eventName, payload as RealtimeEventEnvelope<CustomerTicketChangedData>);
      }
      markRealtimeDestinationPublished(key);
      targetCount += 1;
      publishedNow += 1;
    } catch {
      releaseRealtimeDestination(key);
      hadFailure = true;
    }
  }
  return {
    status: hadFailure ? "failed" : publishedNow > 0 ? "published" : "duplicate",
    eventId: publishedNow > 0 ? payload.eventId : null,
    targetCount,
  };
};

export const publishBusinessChanged = (
  data: BusinessChangedData,
  operationKey: string,
): RealtimePublishResult =>
  publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.BUSINESS_CHANGED,
    [realtimeRoomNames.businessOwner(data.businessId)],
    createRealtimeEvent(data),
    operationKey,
  );
