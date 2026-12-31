
import {
  Navigate,
  Outlet,
  Link,
} from "react-router-dom";

import {
  AlertCircle,
  Building2,
} from "lucide-react";

import {
  useBusiness,
} from "../features/business/hooks/useBusiness";

import Button from "../components/ui/Button";

import Spinner from "../components/ui/Spinner";

import { APP_ROUTES } from "./route.constants";
import { getApiError } from "../lib/api-error";
import { useEffect, useState } from "react";
import { useBusinessWorkspaces } from "../features/team/hooks/useTeamManagement";

const ACTIVE_BUSINESS_KEY = "queueless.activeBusinessId";

const BusinessRoute = () => {
  const workspacesQuery = useBusinessWorkspaces();
  const [workspaceReady, setWorkspaceReady] = useState(false);
  let storedBusinessId: string | null = null;
  try { storedBusinessId = localStorage.getItem(ACTIVE_BUSINESS_KEY); } catch { /* Server default remains available. */ }
  useEffect(() => {
    if (!workspacesQuery.isSuccess) return;
    const workspaces = workspacesQuery.data;
    const selectedIsValid = workspaces.some((workspace) => workspace.id === storedBusinessId);
    if (selectedIsValid || workspaces.length === 0) {
      setWorkspaceReady(true);
      return;
    }
    try {
      localStorage.setItem(ACTIVE_BUSINESS_KEY, workspaces[0].id);
      window.location.reload();
    } catch {
      setWorkspaceReady(true);
    }
  }, [workspacesQuery.data, workspacesQuery.isSuccess, storedBusinessId]);
  const businessQuery = useBusiness({
    enabled: workspaceReady || workspacesQuery.isError,
  });

  if (!workspaceReady && !workspacesQuery.isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <Spinner />
        <p className="text-sm text-gray-500">Preparing your business workspace...</p>
      </div>
    );
  }

  if (businessQuery.isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <Spinner />

        <p className="text-sm text-gray-500">
          Loading your business workspace...
        </p>
      </div>
    );
  }

  if (businessQuery.isError) {
    const apiError = getApiError(businessQuery.error);
    if (apiError.statusCode === 403 || apiError.statusCode === 404) {
      return <Navigate to={APP_ROUTES.HOME} replace />;
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <AlertCircle
            size={42}
            className="mx-auto text-red-500"
          />

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            We couldn't load your business information.
            Please check your connection and try again.
          </p>

          <div className="mt-6">
            <Button
              fullWidth
              isLoading={businessQuery.isFetching}
              onClick={() => {
                void businessQuery.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const business = businessQuery.data;

  if (!business) {
    return (
      <Navigate
        to={APP_ROUTES.BUSINESS_SETUP}
        replace
      />
    );
  }

  if (!business.isActive) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 text-center">
          <Building2
            size={42}
            className="mx-auto text-amber-600"
          />

          <h1 className="mt-5 text-xl font-bold text-gray-900">
            Business unavailable
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Your business is currently inactive.
            Please contact support for assistance.
          </p>

          <Link
            to={APP_ROUTES.HOME}
            className="mt-6 inline-flex text-sm font-medium text-emerald-700 hover:underline"
          >
            Return to homepage
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default BusinessRoute;
