
import type { ReactNode } from "react";

import {
  QueryClientProvider,
} from "@tanstack/react-query";

import {
  BrowserRouter,
} from "react-router-dom";

import { MotionConfig } from "motion/react";

import { Toaster } from "sonner";

import { queryClient } from "../lib/query-client";

import AuthInitializer from "../features/auth/components/AuthInitializer";

import SessionLifecycleProvider from "./SessionLifecycleProvider";

import { useAuthStore } from "../features/auth/stores/auth.store";
import RealtimeProvider from "./RealtimeProvider";
import { ThemeProvider } from "../features/theme/ThemeProvider";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  const clearAuthentication = useAuthStore(
    (state) => state.clearAuth,
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionLifecycleProvider
        clearAuthentication={clearAuthentication}
      >
        <ThemeProvider>
        <RealtimeProvider>
          <BrowserRouter>
            <MotionConfig reducedMotion="user">
              <AuthInitializer>
                {children}
              </AuthInitializer>

            <Toaster
              position="top-right"
              richColors
              closeButton
              duration={4000}
              toastOptions={{
                style: {
                  fontFamily:
                    '"Inter Variable", Inter, sans-serif',
                  borderRadius: "12px",
                },
              }}
            />
            </MotionConfig>
          </BrowserRouter>
        </RealtimeProvider>
        </ThemeProvider>
      </SessionLifecycleProvider>
    </QueryClientProvider>
  );
}
