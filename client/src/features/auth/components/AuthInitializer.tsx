import { useEffect, type ReactNode } from "react";

import { toast } from "sonner";

import AuthLoadingScreen from "./AuthLoadingScreen";

import { useAuthStore } from "../stores/auth.store";

import {
  initializeAuth,
  clearAuthSession,
  revalidateAuth,
} from "../services/auth-session.service";

import { subscribeToAuthEvents } from "../../../services/auth-events";

import { useAuthSessionLifecycle } from "../../../providers/SessionLifecycleProvider";

interface AuthInitializerProps {
  children: ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const status = useAuthStore((state) => state.status);
  const { beginSession, endSession } = useAuthSessionLifecycle();

  useEffect(() => {
    const unsubscribe = subscribeToAuthEvents((event) => {
      if (event === "SIGNED_IN") {
        void revalidateAuth(beginSession);

        return;
      }

      const wasAuthenticated =
        useAuthStore.getState().status === "authenticated";

      if (event === "SESSION_EXPIRED") {
        void endSession("expired", {
          broadcast: false,
        });

        if (wasAuthenticated) {
          toast.error("Your session has expired.", {
            description: "Please sign in again to continue.",

            id: "session-expired",
          });
        }

        return;
      }

      void clearAuthSession();
    });

    void initializeAuth(beginSession);

    return unsubscribe;
  }, [beginSession, endSession]);

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
