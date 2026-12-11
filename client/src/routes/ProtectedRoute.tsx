
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  useAuthStore,
} from "../features/auth/stores/auth.store";

import AuthLoadingScreen from "../features/auth/components/AuthLoadingScreen";

export default function ProtectedRoute() {
  const location = useLocation();

  const status = useAuthStore(
    (state) => state.status
  );

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (status !== "authenticated") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return <Outlet />;
}
