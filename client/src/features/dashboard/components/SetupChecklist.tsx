
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Building2,
  CircleCheck,
  Layers3,
  ListOrdered,
} from "lucide-react";

interface SetupChecklistProps {
  hasBusiness: boolean;
  hasServices?: boolean;
  hasQueues?: boolean;
}

const SetupChecklist = ({
  hasBusiness,
  hasServices = false,
  hasQueues = false,
}: SetupChecklistProps) => {
  const steps = [
    {
      title: "Create your business profile",
      description:
        "Set up your business information.",
      icon: Building2,
      completed: hasBusiness,
      path: "/business/setup",
    },
    {
      title: "Configure your services",
      description:
        "Add services and estimated durations.",
      icon: Layers3,
      completed: hasServices,
      path: "/dashboard/services",
    },
    {
      title: "Launch your first queue",
      description:
        "Create a queue for your customers.",
      icon: ListOrdered,
      completed: hasQueues,
      path: "/dashboard/queues",
    },
  ];

  const completedCount = steps.filter(
    (step) => step.completed
  ).length;

  const progress = Math.round(
    (completedCount / steps.length) * 100
  );

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Business setup
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Complete these steps to get queue-ready.
          </p>
        </div>

        <span className="shrink-0 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {completedCount} of {steps.length}
        </span>
      </div>

      {/* Progress indicator */}

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-xs text-gray-500">
          <span>Setup progress</span>

          <span className="font-semibold text-emerald-700">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Business setup progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-gray-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-[width] duration-500 motion-reduce:transition-none"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      </div>

      {/* Setup steps */}

      <div className="mt-6 divide-y divide-gray-100">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <div
              key={step.title}
              className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  step.completed
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {step.completed ? (
                  <CircleCheck size={22} />
                ) : (
                  <Icon size={21} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  {step.description}
                </p>
              </div>

              {step.completed ? (
                <span className="hidden shrink-0 text-xs font-medium text-emerald-600 sm:block">
                  Completed
                </span>
              ) : (
                <Link
                  to={step.path}
                  aria-label={step.title}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <ArrowRight size={18} />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SetupChecklist;
