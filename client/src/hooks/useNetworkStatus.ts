import {
  useSyncExternalStore,
} from "react";

const subscribe = (
  callback: () => void,
): (() => void) => {
  window.addEventListener(
    "online",
    callback,
  );

  window.addEventListener(
    "offline",
    callback,
  );

  return () => {
    window.removeEventListener(
      "online",
      callback,
    );

    window.removeEventListener(
      "offline",
      callback,
    );
  };
};

const getSnapshot = (): boolean => {
  return navigator.onLine;
};

const getServerSnapshot = (): boolean => {
  return true;
};

export const useNetworkStatus = () => {
  const isOnline =
    useSyncExternalStore(
      subscribe,

      getSnapshot,

      getServerSnapshot,
    );

  return {
    isOnline,

    isOffline: !isOnline,
  };
};