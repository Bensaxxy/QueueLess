import { Routes, Route, Link } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import HomePage from "../pages/HomePage";

import AuthLayout from "../components/layouts/AuthLayout";

import Button from "../components/ui/Button";

function AuthPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary-700"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>

      <p className="mt-3 leading-relaxed text-muted">{description}</p>

      <div className="mt-8 rounded-xl border border-primary-200 bg-primary-50 p-4 text-sm leading-relaxed text-primary-900">
        Our authentication layout is ready. The complete form will be
        implemented in the next phase.
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <span className="text-7xl font-bold text-primary-700">404</span>

      <h1 className="mt-5 text-2xl font-semibold">Page not found</h1>

      <p className="mt-3 text-muted">
        The page you're looking for doesn't exist.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-800"
      >
        Back to home
      </Link>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={
            <AuthPlaceholder
              title="Welcome back."
              description="Sign in to manage your business and queues."
            />
          }
        />

        <Route
          path="/register"
          element={
            <AuthPlaceholder
              title="Create your account."
              description="Start managing your queues with QueueLess."
            />
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
