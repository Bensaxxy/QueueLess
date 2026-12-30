import { REALTIME_EVENT_CONFIG } from "./realtime-event.constants";

type Reservation = { expiresAt: number; published: boolean };
const reservations = new Map<string, Reservation>();

const prune = (now: number): void => {
  for (const [key, value] of reservations) {
    if (value.expiresAt <= now) reservations.delete(key);
  }
};

export const reserveRealtimeDestination = (key: string, now = Date.now()): boolean => {
  prune(now);
  if (reservations.has(key) || reservations.size >= REALTIME_EVENT_CONFIG.MAX_TRACKED_EVENTS) return false;
  reservations.set(key, { expiresAt: now + REALTIME_EVENT_CONFIG.DEDUPLICATION_TTL_MS, published: false });
  return true;
};

export const isRealtimeDestinationPublished = (key: string): boolean =>
  reservations.get(key)?.published === true;

export const markRealtimeDestinationPublished = (key: string, now = Date.now()): void => {
  const reservation = reservations.get(key);
  if (reservation) reservations.set(key, { ...reservation, published: true, expiresAt: now + REALTIME_EVENT_CONFIG.DEDUPLICATION_TTL_MS });
};

export const releaseRealtimeDestination = (key: string): void => {
  const reservation = reservations.get(key);
  if (reservation && !reservation.published) reservations.delete(key);
};

export const clearRealtimeEventRegistry = (): void => reservations.clear();
