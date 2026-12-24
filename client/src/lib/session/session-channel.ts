import {
  SESSION_CONFIG,
} from "./session.constants";

import type {
  SessionChannelMessage,
  SessionEndEvent,
  SessionEndReason,
} from "./session.types";

const senderId =
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random()}`;

const validReasons =
  new Set<SessionEndReason>([
    "logout",
    "expired",
    "account_changed",
    "remote_logout",
    "unauthorized",
  ]);

const listeners =
  new Set<
    (event: SessionEndEvent) => void
  >();

let channel:
  BroadcastChannel | null = null;

let initialized = false;

const isSessionChannelMessage = (
  value: unknown,
): value is SessionChannelMessage => {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const message =
    value as Partial<SessionChannelMessage>;

  const event = message.event;

  return (
    message.type === "session.ended" &&
    typeof message.senderId === "string" &&
    Boolean(event) &&
    typeof event?.userId === "string" &&
    event.userId.length > 0 &&
    typeof event.reason === "string" &&
    validReasons.has(event.reason) &&
    typeof event.occurredAt === "number" &&
    Number.isFinite(event.occurredAt)
  );
};

const handleMessage = (
  value: unknown,
): void => {
  if (!isSessionChannelMessage(value)) {
    return;
  }

  if (value.senderId === senderId) {
    return;
  }

  const age =
    Date.now() -
    value.event.occurredAt;

  if (
    age < -5_000 ||
    age > SESSION_CONFIG.MAX_EVENT_AGE_MS
  ) {
    return;
  }

  listeners.forEach((listener) => {
    try {
      listener(value.event);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn(
          "[Session channel listener]",
          error,
        );
      }
    }
  });
};

const handleStorageEvent = (
  event: StorageEvent,
): void => {
  if (
    event.key !==
      SESSION_CONFIG.STORAGE_EVENT_KEY ||
    !event.newValue
  ) {
    return;
  }

  try {
    handleMessage(
      JSON.parse(event.newValue),
    );
  } catch {
    // Ignore malformed messages.
  }
};

export const initializeSessionChannel =
  (): void => {
    if (
      initialized ||
      typeof window === "undefined"
    ) {
      return;
    }

    initialized = true;

    if (
      typeof BroadcastChannel !==
      "undefined"
    ) {
      try {
        channel = new BroadcastChannel(
          SESSION_CONFIG.CHANNEL_NAME,
        );

        channel.onmessage = (event) => {
          handleMessage(event.data);
        };
      } catch {
        channel = null;
      }
    }

    window.addEventListener(
      "storage",
      handleStorageEvent,
    );
  };

export const subscribeToSessionEvents = (
  listener: (
    event: SessionEndEvent,
  ) => void,
): (() => void) => {
  initializeSessionChannel();

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const broadcastSessionEnded = (
  event: SessionEndEvent,
): void => {
  initializeSessionChannel();

  const message: SessionChannelMessage = {
    type: "session.ended",

    senderId,

    event,
  };

  try {
    if (channel) {
      channel.postMessage(message);

      return;
    }
  } catch {
    // Fall back to storage events.
  }

  try {
    window.localStorage.setItem(
      SESSION_CONFIG.STORAGE_EVENT_KEY,
      JSON.stringify(message),
    );

    window.localStorage.removeItem(
      SESSION_CONFIG.STORAGE_EVENT_KEY,
    );
  } catch {
    // Cross-tab synchronization is
    // best-effort when storage is blocked.
  }
};

export const closeSessionChannel =
  (): void => {
    channel?.close();

    channel = null;

    if (typeof window !== "undefined") {
      window.removeEventListener(
        "storage",
        handleStorageEvent,
      );
    }

    listeners.clear();

    initialized = false;
  };