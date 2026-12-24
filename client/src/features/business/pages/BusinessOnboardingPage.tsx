import { useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import { motion } from "motion/react";

import { toast } from "sonner";

import {
  ArrowLeft,
  Building2,
  Check,
  Clock3,
  ListChecks,
  UsersRound,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import Spinner from "../../../components/ui/Spinner";

import { getApiError } from "../../../lib/api-error";

import BusinessForm from "../components/BusinessForm";

import { useBusiness } from "../hooks/useBusiness";

import { useCreateBusiness } from "../hooks/useCreateBusiness";

import { BUSINESS_ERROR_CODES } from "../constants/business.constants";

import type { CreateBusinessPayload } from "../types/business.types";
import Logo from "../../../components/common/Logo";
import { APP_ROUTES } from "../../../routes/route.constants";

const setupSteps = [
  {
    title: "Set up your business",
    description: "Tell us about your business.",
    icon: Building2,
    active: true,
  },
  {
    title: "Configure your services",
    description: "Add the services you offer.",
    icon: ListChecks,
    active: false,
  },
  {
    title: "Launch your first queue",
    description: "Start serving customers digitally.",
    icon: UsersRound,
    active: false,
  },
];

const BusinessOnboardingPage = () => {
  const navigate = useNavigate();

  const [formError, setFormError] = useState<string | null>(null);

  const businessQuery = useBusiness();

  const createBusinessMutation = useCreateBusiness();

  const handleCreateBusiness = async (payload: CreateBusinessPayload) => {
    setFormError(null);

    try {
      await createBusinessMutation.mutateAsync(payload);

      toast.success("Your business has been created successfully.");

      navigate(APP_ROUTES.BUSINESS_SETUP_SUCCESS, {
        replace: true,
      });
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.code === BUSINESS_ERROR_CODES.ALREADY_EXISTS) {
        const result = await businessQuery.refetch();

        if (result.data) {
          navigate(APP_ROUTES.DASHBOARD, {
            replace: true,
          });

          return;
        }
      }

      setFormError(apiError.message);
    }
  };

  if (businessQuery.isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <Spinner />

        <p className="text-sm text-gray-500">
          Checking your business information...
        </p>
      </div>
    );
  }

  if (businessQuery.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-gray-900">
            Unable to load your business
          </h1>

          <p className="mt-3 text-sm text-gray-500">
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

  if (
    businessQuery.data &&
    !createBusinessMutation.isPending &&
    !createBusinessMutation.isSuccess
  ) {
    return <Navigate to={APP_ROUTES.DASHBOARD} replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}

      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />

          <Button variant="ghost" onClick={() => navigate(APP_ROUTES.WELCOME)}>
            <ArrowLeft size={17} />

            <span>Back</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:py-12">
        {/* Branded sidebar */}

        <aside className="relative hidden overflow-hidden rounded-3xl bg-emerald-900 p-8 text-white lg:sticky lg:top-8 lg:block lg:self-start">
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full border border-white/10" />

          <div className="relative">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100">
              Getting started
            </span>

            <h2 className="mt-8 text-3xl font-bold leading-tight">
              Your business.
              <br />
              Less waiting.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">
              Create a smoother experience for your customers and take control
              of your daily operations.
            </p>

            <div className="mt-12 space-y-8">
              {setupSteps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div key={step.title} className="flex gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        step.active
                          ? "bg-white text-emerald-900"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    <div>
                      <p className="text-xs text-emerald-200/70">
                        Step {index + 1}
                      </p>

                      <h3 className="mt-1 text-sm font-semibold">
                        {step.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-emerald-100/70">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 border-t border-white/15 pt-6">
              <div className="flex items-center gap-3">
                <Clock3 size={20} className="text-emerald-200" />

                <p className="text-sm font-medium">
                  Setup takes just a few minutes.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-emerald-100/70">
                <Check size={15} />
                No technical knowledge required.
              </div>
            </div>
          </div>
        </aside>

        {/* Main form */}

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto w-full max-w-3xl rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10"
        >
          <div className="mb-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Building2 size={27} />
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-emerald-700 lg:hidden">
              Step 1 of 3
            </p>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Set up your business
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-gray-500">
              Tell us a little about your business to start managing your
              customer queues with QueueLess.
            </p>
          </div>

          <BusinessForm
            onSubmit={handleCreateBusiness}
            isLoading={createBusinessMutation.isPending}
            error={formError}
          />
        </motion.section>
      </main>
    </div>
  );
};

export default BusinessOnboardingPage;
