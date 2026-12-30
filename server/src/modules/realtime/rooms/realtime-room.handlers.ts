import { REALTIME_ROOM_EVENTS } from "./realtime-room.constants";
import { queueManagementRoomRequestSchema } from "./realtime-room.validation";
import { REALTIME_ROOM_ERROR_CODES } from "./realtime-room.errors";
import { realtimeLogger } from "../realtime.logger";
import type { RealtimeSocket } from "../realtime.types";
import { subscribeToQueueManagement, unsubscribeFromQueueManagement } from "./realtime-room.service";
import { cleanupRealtimeRooms } from "./realtime-room.service";

export const registerRealtimeRoomHandlers = (socket: RealtimeSocket): void => {
  socket.on(REALTIME_ROOM_EVENTS.SUBSCRIBE, (input, acknowledge) => {
    const parsed = queueManagementRoomRequestSchema.safeParse(input);
    if (!parsed.success) {
      acknowledge?.({ success: false, code: REALTIME_ROOM_ERROR_CODES.INVALID_REQUEST });
      return;
    }
    void subscribeToQueueManagement(socket, parsed.data).then(
      (result) => acknowledge?.(result),
      () => {
        realtimeLogger.debug("Realtime room subscription was denied.", { socketId: socket.id });
        acknowledge?.({ success: false, code: REALTIME_ROOM_ERROR_CODES.ACCESS_DENIED });
      },
    );
  });

  socket.on(REALTIME_ROOM_EVENTS.UNSUBSCRIBE, (input, acknowledge) => {
    const parsed = queueManagementRoomRequestSchema.safeParse(input);
    if (!parsed.success) {
      acknowledge?.({ success: false, code: REALTIME_ROOM_ERROR_CODES.INVALID_REQUEST });
      return;
    }
    void unsubscribeFromQueueManagement(socket, parsed.data).then(
      (result) => acknowledge?.(result),
      () => acknowledge?.({ success: false, code: REALTIME_ROOM_ERROR_CODES.ACCESS_DENIED }),
    );
  });

  socket.once("disconnect", () => cleanupRealtimeRooms(socket));
};
