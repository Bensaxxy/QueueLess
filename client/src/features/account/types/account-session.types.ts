export type DeviceType = "desktop" | "mobile" | "tablet" | "unknown";

export interface DeviceInformation {
  name: string;

  browser: string;

  browserVersion: string | null;

  operatingSystem: string;

  operatingSystemVersion: string | null;

  deviceType: DeviceType;
}

export interface AccountSession {
  id: string;

  device: DeviceInformation;

  isCurrent: boolean;

  createdAt: string;

  lastActiveAt: string;

  expiresAt: string;
}

export interface AccountSessionSummary {
  total: number;

  otherSessions: number;
}

export interface AccountSessionListResponse {
  sessions: AccountSession[];

  summary: AccountSessionSummary;
}

export interface RevokeAccountSessionResponse {
  sessionId: string;
}

export interface RevokeOtherSessionsResponse {
  revokedCount: number;
}

export type SessionRevokeTarget =
  | {
      type: "single";

      session: AccountSession;
    }
  | {
      type: "all";
    };
