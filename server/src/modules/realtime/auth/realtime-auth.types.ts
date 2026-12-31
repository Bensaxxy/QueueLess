import type {
  REALTIME_AUTH_ERROR_CODES,
} from "./realtime-auth.constants";
import type { TeamRole } from "../../team/team.constants";

export type RealtimeAuthType =
  | "business"
  | "customer";

export interface BusinessSocketCredentials {
  type: "business";

  accessToken: string;

  businessId?: string;
}

export interface CustomerSocketCredentials {
  type: "customer";

  ticketId: string;

  accessToken: string;
}

export type RealtimeSocketCredentials =
  | BusinessSocketCredentials
  | CustomerSocketCredentials;

export interface BusinessSocketIdentity {
  type: "business";

  userId: string;

  businessId: string;

  role: TeamRole;

  membershipId: string | null;

  queueIds: string[];

  sessionId: string | null;

  expiresAt: number;

  authenticatedAt: string;
}

export interface CustomerSocketIdentity {
  type: "customer";

  ticketId: string;

  queueId: string;

  businessId: string;

  expiresAt: number | null;

  authenticatedAt: string;
}

export type RealtimeSocketIdentity =
  | BusinessSocketIdentity
  | CustomerSocketIdentity;

export type RealtimeAuthErrorCode =
  (typeof REALTIME_AUTH_ERROR_CODES)[
    keyof typeof REALTIME_AUTH_ERROR_CODES
  ];

export interface RealtimeAuthErrorPayload {
  code: RealtimeAuthErrorCode;

  retryable: boolean;
}

export interface VerifiedBusinessAccess {
  userId: string;

  businessId: string;

  role: TeamRole;

  membershipId: string | null;

  queueIds: string[];

  sessionId: string | null;

  expiresAt: number;
}

export interface VerifiedCustomerAccess {
  ticketId: string;

  queueId: string;

  businessId: string;

  expiresAt: number | null;
}

export interface RealtimeAuthRevokedPayload {
  code: RealtimeAuthErrorCode;

  occurredAt: string;
}
