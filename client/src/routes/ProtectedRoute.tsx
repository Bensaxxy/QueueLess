import { Navigate, Outlet } from "react-router-dom";

import { useAuthStore } from "../features/auth/stores/auth.store";

import { APP_ROUTES } from "./route.constants";

import Spinner from "../components/ui/Spinner";

export default function ProtectedRoute() {
  const status = useAuthStore((state) => state.status);

  const user = useAuthStore((state) => state.user);

  // ========================================
  // AUTHENTICATION LOADING
  // ========================================

  if (status === "loading") {
    return (
      <div
        className="
          flex min-h-screen
          flex-col items-center
          justify-center gap-4
          bg-background
        "
      >
        <Spinner />

        <p className="text-sm text-muted">Checking your session...</p>
      </div>
    );
  }

  // ========================================
  // UNAUTHENTICATED USER
  // ========================================

  if (status !== "authenticated" || !user) {
    return <Navigate to={APP_ROUTES.LOGIN} replace />;
  }

  // ========================================
  // INACTIVE ACCOUNT
  // ========================================

  if (!user.isActive) {
    return <Navigate to="/" replace />;
  }

  // ========================================
  // UNVERIFIED ACCOUNT
  // ========================================

  if (!user.isEmailVerified) {
    return (
      <Navigate
        to="/check-email"
        replace
        state={{
          email: user.email,
        }}
      />
    );
  }

  // ========================================
  // AUTHORIZED USER
  // ========================================

  return <Outlet />;
}
