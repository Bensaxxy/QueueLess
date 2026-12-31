import { requireBusinessSocket, requireRealtimeIdentity } from "../auth/realtime-auth.guards";
import { assertQueueManagementAccess } from "./realtime-room.authorization";
import {
  allowSubscriptionRequest,
  clearRealtimeRoomState,
  getManagedQueueRooms,
  getPendingQueueRooms,
} from "./realtime-room.dependencies";
import { realtimeRoomNames } from "./realtime-room.names";
import { REALTIME_ROOM_CONFIG } from "./realtime-room.constants";
import { REALTIME_ROOM_ERROR_CODES } from "./realtime-room.errors";
import type { RealtimeSocket } from "../realtime.types";
import type { QueueManagementRoomRequest, RoomSubscriptionAcknowledgement } from "./realtime-room.types";

export const joinIdentityRooms = async (socket: RealtimeSocket): Promise<void> => {
  const identity = requireRealtimeIdentity(socket);
  if (identity.type === "business") {
    const rooms = [realtimeRoomNames.notificationUser(identity.userId)];
    if (identity.role === "OWNER") rooms.push(realtimeRoomNames.businessOwner(identity.businessId));
    await socket.join(rooms);
    return;
  }
  await socket.join([
    realtimeRoomNames.customerQueue(identity.queueId),
    realtimeRoomNames.customerTicket(identity.ticketId),
  ]);
};

export const subscribeToQueueManagement = async (
  socket: RealtimeSocket,
  payload: QueueManagementRoomRequest,
): Promise<RoomSubscriptionAcknowledgement> => {
  if (!allowSubscriptionRequest(
    socket,
    Date.now(),
    REALTIME_ROOM_CONFIG.SUBSCRIPTION_WINDOW_MS,
    REALTIME_ROOM_CONFIG.MAX_SUBSCRIPTION_REQUESTS_PER_MINUTE,
  )) {
    return { success: false, code: REALTIME_ROOM_ERROR_CODES.RATE_LIMITED };
  }

  const identity = requireBusinessSocket(socket);
  const room = realtimeRoomNames.queueManagement(payload.queueId);
  const subscribed = getManagedQueueRooms(socket);
  if (subscribed.has(room)) {
    return { success: true, rooms: [room] };
  }
  const pending = getPendingQueueRooms(socket);
  if (pending.has(room)) {
    return { success: false, code: REALTIME_ROOM_ERROR_CODES.SUBSCRIPTION_PENDING };
  }
  if (subscribed.size + pending.size >= REALTIME_ROOM_CONFIG.MAX_MANAGED_QUEUES_PER_SOCKET) {
    return { success: false, code: REALTIME_ROOM_ERROR_CODES.SUBSCRIPTION_LIMIT };
  }

  pending.add(room);
  try {
    await assertQueueManagementAccess(identity, payload.queueId);
    if (!socket.connected || !pending.has(room)) {
      return { success: false, code: REALTIME_ROOM_ERROR_CODES.ACCESS_DENIED };
    }
    await socket.join(room);
    if (!socket.connected || !pending.has(room)) {
      await socket.leave(room);
      return { success: false, code: REALTIME_ROOM_ERROR_CODES.ACCESS_DENIED };
    }
    subscribed.add(room);
    return { success: true, rooms: [room] };
  } finally {
    pending.delete(room);
  }
};

export const unsubscribeFromQueueManagement = async (
  socket: RealtimeSocket,
  payload: QueueManagementRoomRequest,
): Promise<RoomSubscriptionAcknowledgement> => {
  if (!allowSubscriptionRequest(
    socket,
    Date.now(),
    REALTIME_ROOM_CONFIG.SUBSCRIPTION_WINDOW_MS,
    REALTIME_ROOM_CONFIG.MAX_SUBSCRIPTION_REQUESTS_PER_MINUTE,
  )) {
    return { success: false, code: REALTIME_ROOM_ERROR_CODES.RATE_LIMITED };
  }
  requireBusinessSocket(socket);
  const room = realtimeRoomNames.queueManagement(payload.queueId);
  getPendingQueueRooms(socket).delete(room);
  const subscribed = getManagedQueueRooms(socket);
  if (subscribed.delete(room)) {
    await socket.leave(room);
  }
  return { success: true, rooms: [room] };
};

export const cleanupRealtimeRooms = (socket: RealtimeSocket): void => {
  clearRealtimeRoomState(socket);
};
