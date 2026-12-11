import { Route, Routes } from "react-router-dom";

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
import VerifyEmailPage from "../features/auth/pages/VerifyEmailPage";
import CheckYourEmailPage from "../features/auth/pages/CheckYourEmailPage";
import BusinessOnboardingPage from "../features/business/pages/BusinessOnboardingPage";
import BusinessSetupSuccessPage from "../features/business/pages/BusinessSetupSuccessPage";
import BusinessRoute from "./BusinessRoute";
import BusinessWorkspacePage from "../features/business/pages/BusinessWorkspacePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage */}

      <Route path="/" element={<HomePage />} />

      {/* Guest-only authentication routes */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Public password reset route */}

      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/check-email" element={<CheckYourEmailPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
      </Route>

      {/* Protected application routes */}

      <Route element={<ProtectedRoute />}>
        <Route path="/welcome" element={<WelcomePage />} />

        <Route path="/business/setup" element={<BusinessOnboardingPage />} />

        <Route
          path="/business/setup-success"
          element={<BusinessSetupSuccessPage />}
        />

        <Route element={<BusinessRoute />}>
          <Route path="/dashboard" element={<BusinessWorkspacePage />} />
        </Route>
      </Route>

      {/* Not found */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
