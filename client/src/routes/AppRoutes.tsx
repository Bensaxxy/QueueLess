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
import ComingSoonPage from "../features/dashboard/pages/ComingSoonPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  ChartNoAxesCombined,
  Layers3,
  ListOrdered,
  Settings,
  UsersRound,
} from "lucide-react";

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
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />

            <Route
              path="queues"
              element={
                <ComingSoonPage
                  title="Live queues"
                  description="Create and manage your digital customer queues."
                  icon={ListOrdered}
                  message="Manage waiting customers, call the next customer and control your queues in real time."
                />
              }
            />

            <Route
              path="services"
              element={
                <ComingSoonPage
                  title="Services"
                  description="Manage the services your business offers."
                  icon={Layers3}
                  message="Create services, configure estimated durations and control service availability."
                />
              }
            />

            <Route
              path="customers"
              element={
                <ComingSoonPage
                  title="Customers"
                  description="Manage customer interactions and queue history."
                  icon={UsersRound}
                />
              }
            />

            <Route
              path="analytics"
              element={
                <ComingSoonPage
                  title="Analytics"
                  description="Understand your business performance and customer waiting times."
                  icon={ChartNoAxesCombined}
                />
              }
            />

            <Route
              path="settings"
              element={
                <ComingSoonPage
                  title="Settings"
                  description="Manage your business profile and workspace preferences."
                  icon={Settings}
                />
              }
            />
          </Route>
        </Route>
      </Route>

      {/* Not found */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
