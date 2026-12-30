import { RealtimeAuthError } from "../auth/realtime-auth.errors";
import { REALTIME_AUTH_ERROR_CODES } from "../auth/realtime-auth.constants";
import type { BusinessSocketIdentity } from "../auth/realtime-auth.types";
import { canManageRealtimeQueue } from "./realtime-room.dependencies";

export const assertQueueManagementAccess = async (
  identity: BusinessSocketIdentity,
  queueId: string,
): Promise<void> => {
  if (!(await canManageRealtimeQueue(identity, queueId))) {
    throw new RealtimeAuthError(
      "You do not have access to manage this queue.",
      REALTIME_AUTH_ERROR_CODES.ACCESS_DENIED,
    );
  }
};
