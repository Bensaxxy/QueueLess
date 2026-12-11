
import {
  Navigate,
  Outlet,
} from "react-router-dom";

import {
  useAuthStore,
} from "../features/auth/stores/auth.store";

import AuthLoadingScreen from "../features/auth/components/AuthLoadingScreen";

export default function GuestRoute() {
  const status = useAuthStore(
    (state) => state.status
  );

  if (status === "loading") {
    return <AuthLoadingScreen />;
  }

  if (status === "authenticated") {
    return (
      <Navigate
        to="/welcome"
        replace
      />
    );
  }

  return <Outlet />;
}
