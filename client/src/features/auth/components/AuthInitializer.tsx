import { useEffect, type ReactNode } from "react";

import { RefreshCw, WifiOff } from "lucide-react";

import { toast } from "sonner";

import Button from "../../../components/ui/Button";
import Logo from "../../../components/common/Logo";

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

  const error = useAuthStore((state) => state.error);

  useEffect(() => {
    const unsubscribe = subscribeToAuthEvents((event) => {
      if (event === "SIGNED_IN") {
        void revalidateAuth();

        return;
      }

      const wasAuthenticated =
        useAuthStore.getState().status === "authenticated";

      clearAuthSession();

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

  if (status === "error") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
        <Logo size="lg" />

        <div className="mt-10 w-full max-w-md rounded-3xl border border-border bg-white p-8 text-center shadow-soft">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <WifiOff size={30} aria-hidden="true" />
          </div>

          <h1 className="text-xl font-bold">Unable to connect</h1>

          <p role="alert" className="mt-3 text-sm leading-relaxed text-muted">
            {error ?? "We could not verify your session."}
          </p>

          <Button
            fullWidth
            className="mt-7"
            onClick={() => {
              void revalidateAuth();
            }}
          >
            <RefreshCw size={17} />
            Try again
          </Button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
