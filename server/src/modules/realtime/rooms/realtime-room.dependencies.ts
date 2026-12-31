import { Queue } from "../../queues/queue.model";

import type { RealtimeSocket } from "../realtime.types";
import type { BusinessSocketIdentity } from "../auth/realtime-auth.types";
import { BusinessMembership } from "../../team/business-membership.model";

export const canManageRealtimeQueue = async (
  identity: BusinessSocketIdentity,
  queueId: string,
): Promise<boolean> => {
  const query = {
    _id: queueId,
    businessId: identity.businessId,
  };
  const queue = await Queue.exists(query);
  if (!queue) return false;
  if (identity.role === "OWNER") return true;
  return Boolean(identity.membershipId && await BusinessMembership.exists({
    _id: identity.membershipId,
    businessId: identity.businessId,
    userId: identity.userId,
    status: "ACTIVE",
    queueIds: queueId,
  }));
};

const managedQueues = new WeakMap<RealtimeSocket, Set<string>>();
const pendingQueues = new WeakMap<RealtimeSocket, Set<string>>();
const requestTimes = new WeakMap<RealtimeSocket, number[]>();

export const getManagedQueueRooms = (
  socket: RealtimeSocket,
): Set<string> => {
  let rooms = managedQueues.get(socket);
  if (!rooms) {
    rooms = new Set();
    managedQueues.set(socket, rooms);
  }
  return rooms;
};

export const getPendingQueueRooms = (socket: RealtimeSocket): Set<string> => {
  let rooms = pendingQueues.get(socket);
  if (!rooms) {
    rooms = new Set();
    pendingQueues.set(socket, rooms);
  }
  return rooms;
};

export const allowSubscriptionRequest = (
  socket: RealtimeSocket,
  now: number,
  windowMs: number,
  maxRequests: number,
): boolean => {
  const recent = (requestTimes.get(socket) ?? []).filter(
    (timestamp) => now - timestamp < windowMs,
  );
  if (recent.length >= maxRequests) {
    requestTimes.set(socket, recent);
    return false;
  }
  recent.push(now);
  requestTimes.set(socket, recent);
  return true;
};

export const clearRealtimeRoomState = (socket: RealtimeSocket): void => {
  managedQueues.delete(socket);
  pendingQueues.delete(socket);
  requestTimes.delete(socket);
};
