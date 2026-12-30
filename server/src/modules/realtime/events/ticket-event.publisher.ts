import { randomUUID } from "node:crypto";
import { realtimeRoomNames } from "../rooms/realtime-room.names";
import { REALTIME_DOMAIN_EVENTS, TICKET_EXECUTION_EVENT_MAP } from "./realtime-event.constants";
import { createRealtimeEvent } from "./realtime-event.factory";
import { publishBusinessChanged, publishRealtimeEvent } from "./realtime-event.publisher";
import { ticketEventInputSchema } from "./realtime-event.validation";
import type { CustomerQueueChangedData, CustomerTicketChangedData, QueueChangedData, RealtimePublishResult, TicketEventInput, TicketExecutionEventInput } from "./realtime-event.types";

const noChange = (): RealtimePublishResult => ({ status: "duplicate", eventId: null, targetCount: 0 });

export const publishTicketChanged = (input: TicketEventInput): RealtimePublishResult => {
  const parsed = ticketEventInputSchema.safeParse(input);
  if (!parsed.success) return { status: "failed", eventId: null, targetCount: 0 };
  const data = parsed.data;
  if (data.alreadyApplied || data.replayed) return noChange();
  const operationId = data.requestId ?? randomUUID();
  const result = publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.QUEUE_CHANGED,
    [realtimeRoomNames.queueManagement(data.queueId)],
    createRealtimeEvent<QueueChangedData>({
      businessId: data.businessId,
      queueId: data.queueId,
      action: data.action,
      ticketId: data.ticketId,
      ...(data.executionRevision === undefined ? {} : { executionRevision: data.executionRevision }),
    }),
    `queueTicket:${operationId}`,
  );
  publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.CUSTOMER_TICKET_CHANGED,
    [realtimeRoomNames.customerTicket(data.ticketId)],
    createRealtimeEvent({ ticketId: data.ticketId, queueId: data.queueId, action: data.action, ...(data.executionRevision === undefined ? {} : { executionRevision: data.executionRevision }) } satisfies CustomerTicketChangedData),
    `customerTicket:${operationId}`,
  );
  publishBusinessChanged({ businessId: data.businessId, resourceType: "ticket", resourceId: data.ticketId, action: data.action, queueId: data.queueId, ...(data.executionRevision === undefined ? {} : { executionRevision: data.executionRevision }), ...(data.requestId ? { requestId: data.requestId } : {}) }, `business:ticket:${operationId}`);
  publishRealtimeEvent(
    REALTIME_DOMAIN_EVENTS.CUSTOMER_QUEUE_CHANGED,
    [realtimeRoomNames.customerQueue(data.queueId)],
    createRealtimeEvent({ queueId: data.queueId, reason: "queue_updated", ...(data.executionRevision === undefined ? {} : { executionRevision: data.executionRevision }) } satisfies CustomerQueueChangedData),
    `customerQueue:ticket:${operationId}`,
  );
  return result;
};

export const publishTicketExecutionChanged = (input: TicketExecutionEventInput): RealtimePublishResult =>
  publishTicketChanged({ ...input, action: TICKET_EXECUTION_EVENT_MAP[input.action] });
