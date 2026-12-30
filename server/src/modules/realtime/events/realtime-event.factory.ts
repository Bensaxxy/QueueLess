import { randomUUID } from "node:crypto";
import { REALTIME_EVENT_CONFIG } from "./realtime-event.constants";
import type { RealtimeEventEnvelope } from "./realtime-event.types";

export const createRealtimeEvent = <T>(data: T): RealtimeEventEnvelope<T> => ({
  eventId: randomUUID(),
  version: REALTIME_EVENT_CONFIG.VERSION,
  occurredAt: new Date().toISOString(),
  data,
});
