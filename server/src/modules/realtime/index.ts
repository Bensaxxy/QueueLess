export {
  initializeRealtimeServer,
  getRealtimeServer,
  getOptionalRealtimeServer,
  isRealtimeServerInitialized,
  getRealtimeHealthStatus,
  shutdownRealtimeServer,
} from "./realtime.server";

export { getRealtimeConfiguration, isRealtimeEnabled } from "./realtime.config";

export {
  REALTIME_CONFIG,
  REALTIME_EVENTS,
  REALTIME_ERROR_CODES,
} from "./realtime.constants";

export { RealtimeError } from "./realtime.errors";

export { realtimeLogger } from "./realtime.logger";

export * from "./events";
export * from "./rooms";

export type {
  RealtimeServer,
  RealtimeSocket,
  RealtimeSocketData,
  RealtimeConfiguration,
  RealtimeHealthStatus,
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  RealtimeServerReadyPayload,
  RealtimePingResponse,
  RealtimeServerShutdownPayload,
} from "./realtime.types";
export * from "./auth";
