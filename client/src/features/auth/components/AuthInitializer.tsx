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

interface AuthInitializerProps {
  children: ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    const unsubscribe = subscribeToAuthEvents((event) => {
      if (event === "SIGNED_IN") {
        void revalidateAuth();

        return;
      }

      const wasAuthenticated =
        useAuthStore.getState().status === "authenticated";

      void clearAuthSession();

      if (event === "SESSION_EXPIRED" && wasAuthenticated) {
        toast.error("Your session has expired.", {
          description: "Please sign in again to continue.",

          id: "session-expired",
        });
      }
    });

    void initializeAuth();

    return unsubscribe;
  }, []);

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
