import type { UserRole } from "../../types/enums";

export interface AccessTokenPayload {
  sub: string;
  sessionId: string;
  role: UserRole;
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
  type: "refresh";
  jti: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
  role: UserRole;
}

export interface SessionMetadata {
  ipAddress?: string;
  userAgent?: string;
}
