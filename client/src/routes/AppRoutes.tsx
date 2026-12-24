import { Route, Routes } from "react-router-dom";

import { ChartNoAxesCombined, UsersRound } from "lucide-react";

import AuthLayout from "../components/layouts/AuthLayout";

import HomePage from "../pages/HomePage";

import WelcomePage from "../pages/WelcomePage";

import NotFoundPage from "../pages/NotFoundPage";

import LoginPage from "../features/auth/pages/LoginPage";

import RegisterPage from "../features/auth/pages/RegisterPage";

import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";

import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";

import VerifyEmailPage from "../features/auth/pages/VerifyEmailPage";

import CheckYourEmailPage from "../features/auth/pages/CheckYourEmailPage";

import BusinessOnboardingPage from "../features/business/pages/BusinessOnboardingPage";

import BusinessSetupSuccessPage from "../features/business/pages/BusinessSetupSuccessPage";

import ComingSoonPage from "../features/dashboard/pages/ComingSoonPage";

import DashboardPage from "../features/dashboard/pages/DashboardPage";

import ServicesPage from "../features/services/pages/ServicesPage";

import SettingsPage from "../features/settings/pages/SettingsPage";

import QueuesPage from "../features/queues/pages/QueuesPage";

import PublicQueuePage from "../features/public-queue/pages/PublicQueuePage";

import CustomerTicketPage from "../features/customer-tickets/pages/CustomerTicketPage";

import QueueExecutionPage from "../features/queue-execution/pages/QueueExecutionPage";

import DashboardLayout from "../layouts/DashboardLayout";

import GuestRoute from "./GuestRoute";

import ProtectedRoute from "./ProtectedRoute";

import BusinessRoute from "./BusinessRoute";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage */}

      <Route path="/" element={<HomePage />} />

      {/* Public queue */}

      <Route
        path="/join/:businessSlug/:queueSlug"
        element={<PublicQueuePage />}
      />

      {/* Customer digital ticket */}

      <Route path="/ticket/:ticketId" element={<CustomerTicketPage />} />

      {/* Guest-only authentication routes */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
      </Route>

      {/* Public password reset */}

      <Route element={<AuthLayout />}>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Email verification */}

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
            {/* Dashboard */}

            <Route index element={<DashboardPage />} />

            {/* Queue configuration */}

            <Route path="queues" element={<QueuesPage />} />

            {/* Queue execution */}

            <Route
              path="queues/:queueId/manage"
              element={<QueueExecutionPage />}
            />

            {/* Services */}

            <Route path="services" element={<ServicesPage />} />

            {/* Customers */}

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

            {/* Analytics */}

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

            {/* Settings */}

            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Not found */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
