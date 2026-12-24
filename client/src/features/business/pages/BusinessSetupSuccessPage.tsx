
import { Navigate, useNavigate } from "react-router-dom";

import { motion } from "motion/react";

import {
  ArrowRight,
  Building2,
  Check,
  Circle,
  CircleCheck,
} from "lucide-react";

// import Logo from "../../../components/Logo";

import Button from "../../../components/ui/Button";

import Spinner from "../../../components/ui/Spinner";

import {
  useBusiness,
} from "../hooks/useBusiness";

import {
  BUSINESS_CATEGORY_LABELS,
} from "../constants/business.constants";
import Logo from "../../../components/common/Logo";
import { APP_ROUTES } from "../../../routes/route.constants";

const BusinessSetupSuccessPage = () => {
  const navigate = useNavigate();

  const businessQuery = useBusiness();

  if (businessQuery.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Spinner />
      </div>
    );
  }

  if (businessQuery.isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-gray-50 p-6">
        <p className="text-sm text-gray-600">
          Unable to retrieve your business information.
        </p>

        <Button
          isLoading={businessQuery.isFetching}
          onClick={() => {
            void businessQuery.refetch();
          }}
        >
          Try again
        </Button>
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
      <Navigate
        to={APP_ROUTES.DASHBOARD}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex h-20 items-center justify-center border-b border-gray-200 bg-white">
        <Logo />
      </header>

      <main className="flex justify-center px-5 py-12 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-7 shadow-sm sm:p-10"
        >
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 18,
              }}
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check
                  size={34}
                  strokeWidth={3}
                />
              </div>
            </motion.div>

            <h1 className="mt-7 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Your business is ready!
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              Congratulations! You've taken the first step
              towards a better customer experience.
            </p>
          </div>

          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Building2 size={23} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="break-words text-sm font-semibold text-gray-900">
                {business.name}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {BUSINESS_CATEGORY_LABELS[business.category]}
              </p>
            </div>

            <CircleCheck
              size={21}
              className="shrink-0 text-emerald-600"
            />
          </div>

          <div className="mt-8 space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">
              What's next?
            </h3>

            <div className="flex items-center gap-3 text-sm text-gray-600">
              <CircleCheck
                size={19}
                className="text-emerald-600"
              />

              Business profile created
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-500">
              <Circle size={19} />

              Configure your services
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-500">
              <Circle size={19} />

              Create your first digital queue
            </div>
          </div>

          <div className="mt-8">
            <Button
              fullWidth
              size="lg"
              onClick={() =>
                navigate(APP_ROUTES.DASHBOARD, {
                  replace: true,
                })
              }
            >
              Go to dashboard

              <ArrowRight size={18} />
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default BusinessSetupSuccessPage;
