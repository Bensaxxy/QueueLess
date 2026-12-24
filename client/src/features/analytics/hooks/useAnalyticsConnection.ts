import { useSyncExternalStore } from "react";

const subscribe = (onStoreChange: () => void): (() => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("online", onStoreChange);

  window.addEventListener("offline", onStoreChange);

  return () => {
    window.removeEventListener("online", onStoreChange);

    window.removeEventListener("offline", onStoreChange);
  };
};

const getSnapshot = (): boolean => {
  if (typeof navigator === "undefined") {
    return true;
  }

  return navigator.onLine;
};

const getServerSnapshot = (): boolean => {
  return true;
};

export const useAnalyticsConnection = () => {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return {
    isOnline,
    isOffline: !isOnline,
  };
};
