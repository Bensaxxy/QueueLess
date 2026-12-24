import type { Server, Socket } from "socket.io";

import type {
  RealtimeSocketIdentity,
  RealtimeAuthRevokedPayload,
} from "./auth/realtime-auth.types";

export interface RealtimeServerReadyPayload {
  protocolVersion: number;

  connectedAt: string;

  authenticated: boolean;

  authType: "business" | "customer";
}

export interface RealtimePingResponse {
  success: true;

  serverTime: string;

  protocolVersion: number;
}

export interface RealtimeServerShutdownPayload {
  reason: "server_shutdown";

  occurredAt: string;
}

export interface ServerToClientEvents {
  "server:ready": (payload: RealtimeServerReadyPayload) => void;

  "server:shutdown": (payload: RealtimeServerShutdownPayload) => void;

  "auth:revoked": (payload: RealtimeAuthRevokedPayload) => void;
}

export interface ClientToServerEvents {
  "server:ping": (
    acknowledgement: (response: RealtimePingResponse) => void,
  ) => void;
}

export interface InterServerEvents {
  "server:heartbeat": (timestamp: string) => void;
}

export interface RealtimeSocketData {
  connectedAt: string;

  authenticated: boolean;

  identity?: RealtimeSocketIdentity;

  authorizationValid: boolean;
}

export type RealtimeServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  RealtimeSocketData
>;

export type RealtimeSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  RealtimeSocketData
>;

export interface RealtimeConfiguration {
  enabled: boolean;

  path: string;

  allowedOrigins: string[];

  pingInterval: number;

  pingTimeout: number;

  connectTimeout: number;

  maxHttpBufferSize: number;
}

export type RealtimeServerStatus =
  | "disabled"
  | "not_initialized"
  | "running"
  | "shutting_down";

export interface RealtimeHealthStatus {
  enabled: boolean;

  status: RealtimeServerStatus;

  connectedClients: number;

  protocolVersion: number;
}

export type RealtimeLogLevel = "info" | "warn" | "error" | "debug";
