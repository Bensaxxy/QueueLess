import { getOptionalRealtimeServer } from "../realtime.server";
import { realtimeRoomNames } from "../rooms/realtime-room.names";
import { revokeRealtimeSocket } from "./realtime-auth.lifecycle";
import { REALTIME_AUTH_ERROR_CODES } from "./realtime-auth.constants";

export const revokeBusinessMemberConnections = (businessId: string, userId: string): void => {
  const io = getOptionalRealtimeServer();
  if (!io) return;
  const room = realtimeRoomNames.notificationUser(userId);
  for (const socket of io.of("/").adapter.rooms.get(room) ?? []) {
    const candidate = io.of("/").sockets.get(socket);
    if (candidate?.data.identity?.type === "business" && candidate.data.identity.userId === userId.toLowerCase() && candidate.data.identity.businessId === businessId.toLowerCase()) {
      revokeRealtimeSocket(candidate, REALTIME_AUTH_ERROR_CODES.BUSINESS_ACCESS_REVOKED);
    }
  }
};
