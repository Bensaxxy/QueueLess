export {
  REALTIME_AUTH_CONFIG,
  REALTIME_AUTH_TYPES,
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";

export {
  RealtimeAuthError,
  RealtimeHandshakeError,
  createHandshakeError,
  normalizeRealtimeAuthError,
} from "./realtime-auth.errors";

export {
  configureRealtimeAuth,
  getRealtimeAuthDependencies,
  isRealtimeAuthConfigured,
} from "./realtime-auth.dependencies";

export {
  authenticateRealtimeConnection,
  revalidateRealtimeIdentity,
} from "./realtime-auth.service";

export { realtimeAuthMiddleware } from "./realtime-auth.middleware";

export {
  requireRealtimeIdentity,
  requireBusinessSocket,
  requireCustomerSocket,
  requireBusinessAccess,
  requireCustomerTicketAccess,
  requireCustomerQueueAccess,
} from "./realtime-auth.guards";

export {
  registerRealtimeAuthLifecycle,
  revokeRealtimeSocket,
} from "./realtime-auth.lifecycle";

export type { RealtimeAuthDependencies } from "./realtime-auth.dependencies";

export type {
  RealtimeAuthType,
  RealtimeSocketCredentials,
  RealtimeSocketIdentity,
  BusinessSocketIdentity,
  CustomerSocketIdentity,
  BusinessSocketCredentials,
  CustomerSocketCredentials,
  VerifiedBusinessAccess,
  VerifiedCustomerAccess,
  RealtimeAuthErrorCode,
  RealtimeAuthErrorPayload,
  RealtimeAuthRevokedPayload,
} from "./realtime-auth.types";
