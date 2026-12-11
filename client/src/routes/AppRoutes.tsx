
import {
  Route,
  Routes,
} from "react-router-dom";

import AuthLayout from "../components/layouts/AuthLayout";

import HomePage from "../pages/HomePage";

import WelcomePage from "../pages/WelcomePage";

import NotFoundPage from "../pages/NotFoundPage";

import LoginPage from "../features/auth/pages/LoginPage";

import RegisterPage from "../features/auth/pages/RegisterPage";

import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";

import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";

import GuestRoute from "./GuestRoute";

import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage */}

      <Route
        path="/"
        element={<HomePage />}
      />

      {/* Guest-only authentication routes */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/register"
            element={<RegisterPage />}
          />

          <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
          />
        </Route>
      </Route>

      {/* Public password reset route */}

      <Route element={<AuthLayout />}>
        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />
      </Route>

      {/* Protected application routes */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/welcome"
          element={<WelcomePage />}
        />
      </Route>

      {/* Not found */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />
    </Routes>
  );
}
