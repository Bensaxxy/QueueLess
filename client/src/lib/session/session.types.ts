export type SessionEndReason =
  | "logout"
  | "expired"
  | "account_changed"
  | "remote_logout"
  | "unauthorized";

export interface SessionIdentity {
  userId: string;
  generation: number;
}

export interface SessionSnapshot {
  identity: SessionIdentity;
  signal: AbortSignal;
}

export interface SessionEndEvent {
  userId: string;
  reason: SessionEndReason;
  occurredAt: number;
}

export interface SessionCleanupContext {
  identity: SessionIdentity | null;
  reason: SessionEndReason;
}

export type SessionCleanupHandler = (
  context: SessionCleanupContext,
) => void | Promise<void>;

export interface SessionChannelMessage {
  type: "session.ended";
  senderId: string;
  event: SessionEndEvent;
}
