import { createContext, useContext } from "react";

import type { useSessionLifecycle } from "../hooks/useSessionLifecycle";

type SessionLifecycleContextValue = ReturnType<
  typeof useSessionLifecycle
>;

export const SessionLifecycleContext =
  createContext<SessionLifecycleContextValue | null>(null);

export const useAuthSessionLifecycle = (): SessionLifecycleContextValue => {
  const context = useContext(SessionLifecycleContext);

  if (!context) {
    throw new Error(
      "useAuthSessionLifecycle must be used inside SessionLifecycleProvider.",
    );
  }

  return context;
};
