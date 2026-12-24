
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

const BusinessRoute = () => {
  const businessQuery = useBusiness();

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
