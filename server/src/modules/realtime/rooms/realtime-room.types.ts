import type { RealtimeSocketIdentity } from "../auth/realtime-auth.types";
import type { RealtimeSocket } from "../realtime.types";

export interface QueueManagementRoomRequest {
  scope: "queue_management";
  queueId: string;
}

export interface RoomSubscriptionAcknowledgement {
  success: boolean;
  code?: string;
  rooms?: string[];
}

export interface RealtimeRoomAuthorizationDependencies {
  canManageQueue: (
    identity: Extract<RealtimeSocketIdentity, { type: "business" }>,
    queueId: string,
  ) => Promise<boolean>;
}

export interface RealtimeRoomHandlerContext {
  socket: RealtimeSocket;
  payload: QueueManagementRoomRequest;
  acknowledge?: (result: RoomSubscriptionAcknowledgement) => void;
}
