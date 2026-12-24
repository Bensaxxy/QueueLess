import { useEffect, type ReactNode } from "react";

import { useSessionLifecycle } from "../hooks/useSessionLifecycle";

import { registerApplicationSessionCleanup } from "../lib/session/register-session-cleanup";

import { SessionLifecycleContext } from "./session-lifecycle.context";

interface SessionLifecycleProviderProps {
  children: ReactNode;

  clearAuthentication: () => void;
}

export default function SessionLifecycleProvider({
  children,
  clearAuthentication,
}: SessionLifecycleProviderProps) {
  const lifecycle = useSessionLifecycle({
    clearAuthentication,
  });

  useEffect(() => {
    return registerApplicationSessionCleanup();
  }, []);

  return (
    <SessionLifecycleContext.Provider value={lifecycle}>
      {children}
    </SessionLifecycleContext.Provider>
  );
}

// This hook is re-exported here for the provider's public API.
// eslint-disable-next-line react-refresh/only-export-components
export { useAuthSessionLifecycle } from "./session-lifecycle.context";
