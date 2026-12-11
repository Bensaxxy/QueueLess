export type AuthEvent = "SIGNED_IN" | "SIGNED_OUT" | "SESSION_EXPIRED";

type AuthEventListener = (event: AuthEvent) => void;

const listeners = new Set<AuthEventListener>();

const channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("queueless-auth")
    : null;

const notifyListeners = (event: AuthEvent): void => {
  listeners.forEach((listener) => {
    listener(event);
  });
};

if (channel) {
  channel.onmessage = (message: MessageEvent) => {
    const event = message.data;

    if (
      event === "SIGNED_IN" ||
      event === "SIGNED_OUT" ||
      event === "SESSION_EXPIRED"
    ) {
      notifyListeners(event);
    }
  };
}

export const subscribeToAuthEvents = (
  listener: AuthEventListener,
): (() => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const publishAuthEvent = (event: AuthEvent): void => {
  channel?.postMessage(event);
};

export const emitSessionExpired = (): void => {
  notifyListeners("SESSION_EXPIRED");

  publishAuthEvent("SESSION_EXPIRED");
};
