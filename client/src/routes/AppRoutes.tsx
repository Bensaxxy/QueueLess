import { Route, Routes } from "react-router-dom";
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
import DashboardPage from "../pages/dashboard/DashboardPage";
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
import AnalyticsPage from "../pages/dashboard/AnalyticsPage";
import CustomersPage from "../pages/dashboard/CustomersPage";
import NotificationsPage from "../features/notifications/pages/NotificationsPage";
import {
  APP_ROUTES,
  ROUTE_PATTERNS,
  DASHBOARD_ROUTE_SEGMENTS,
} from "./route.constants";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public homepage */}

      <Route path={APP_ROUTES.HOME} element={<HomePage />} />

      {/* Public queue */}

      <Route
        path={ROUTE_PATTERNS.PUBLIC_QUEUE}
        element={<PublicQueuePage />}
      />

      {/* Customer digital ticket */}

      <Route
        path={ROUTE_PATTERNS.CUSTOMER_TICKET}
        element={<CustomerTicketPage />}
      />

      {/* Guest-only authentication routes */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />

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

        <Route
          path={APP_ROUTES.BUSINESS_SETUP}
          element={<BusinessOnboardingPage />}
        />

        <Route
          path={APP_ROUTES.BUSINESS_SETUP_SUCCESS}
          element={<BusinessSetupSuccessPage />}
        />

        <Route element={<BusinessRoute />}>
          <Route path={APP_ROUTES.DASHBOARD} element={<DashboardLayout />}>
            {/* Dashboard */}

            <Route index element={<DashboardPage />} />

            {/* Queue configuration */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.QUEUES}
              element={<QueuesPage />}
            />

            {/* Queue execution */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.QUEUE_MANAGEMENT}
              element={<QueueExecutionPage />}
            />

            {/* Services */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.SERVICES}
              element={<ServicesPage />}
            />

            {/* Customers */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.CUSTOMERS}
              element={<CustomersPage />}
            />

            {/* Analytics */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.ANALYTICS}
              element={<AnalyticsPage />}
            />

            <Route path="notifications" element={<NotificationsPage />} />

            {/* Settings */}

            <Route
              path={DASHBOARD_ROUTE_SEGMENTS.SETTINGS}
              element={<SettingsPage />}
            />
          </Route>
        </Route>
      </Route>

      {/* Not found */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
