import { Routes, Route, Link } from "react-router-dom";

import { ArrowLeft, Compass } from "lucide-react";

import HomePage from "../pages/HomePage";

import AuthLayout from "../components/layouts/AuthLayout";

import LoginPage from "../features/auth/pages/LoginPage";

import RegisterPage from "../features/auth/pages/RegisterPage";

import ProtectedRoute from "./ProtectedRoute";

import GuestRoute from "./GuestRoute";
import WelcomePage from "../pages/WelcomePage";

function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-primary-700">
        <Compass size={40} strokeWidth={1.5} aria-hidden="true" />
      </div>

      <span className="text-7xl font-bold tracking-tighter text-primary-700">
        404
      </span>

      <h1 className="mt-5 text-2xl font-semibold tracking-tight">
        Page not found
      </h1>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
        The page you're looking for doesn't exist or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
      >
        <ArrowLeft size={17} />
        Back to home
      </Link>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}

      <Route path="/" element={<HomePage />} />

      {/* Guest-only routes */}

      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Protected routes */}

      <Route element={<ProtectedRoute />}>
        <Route path="/welcome" element={<WelcomePage />} />
      </Route>

      {/* Not found */}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
