import { Link } from "react-router-dom";

import { motion } from "motion/react";

import {
  ArrowRight,
  Building2,
  CircleCheck,
  Clock3,
  History,
  Layers3,
  ListOrdered,
  Plus,
  Settings,
  UsersRound,
} from "lucide-react";

import { useAuthStore } from "../../auth/stores/auth.store";

import { useBusiness } from "../../business/hooks/useBusiness";

import PageHeader from "../components/PageHeader";

import StatCard from "../components/StatCard";
import { useServices } from "../../services/hooks/useServices";
import SetupChecklist from "../components/SetupChecklist";
import { useQueues } from "../../queues/hooks/useQueues";

const quickActions = [
  {
    title: "Add a service",
    description: "Configure your service offerings.",
    icon: Layers3,
    path: "/dashboard/services",
  },
  {
    title: "Create a queue",
    description: "Set up a digital customer queue.",
    icon: ListOrdered,
    path: "/dashboard/queues",
  },
  {
    title: "Business settings",
    description: "Manage your business information.",
    icon: Settings,
    path: "/dashboard/settings",
  },
];

const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);

  const { data: business } = useBusiness();

  const servicesQuery = useServices();

  const hasActiveServices = (servicesQuery.data?.summary.active ?? 0) > 0;

  const isServiceProgressKnown = servicesQuery.isSuccess;

  if (!business) {
    return null;
  }

  const queuesQuery = useQueues();

  const hasQueues = (queuesQuery.data?.summary.total ?? 0) > 0;

  const isQueueProgressKnown = queuesQuery.isSuccess;

  const openQueueCount = queuesQuery.data?.summary.open;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-7"
    >
      {/* Page heading */}

      <PageHeader
        title={`Welcome back, ${user?.firstName || "there"}!`}
        description={`Here's what's happening with ${business.name}.`}
        actions={
          <Link
            to="/dashboard/queues"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Plus size={19} />
            Create queue
          </Link>
        }
      />

      {/* Getting started banner */}

      <section className="relative overflow-hidden rounded-2xl bg-emerald-900 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-20 -right-8 h-64 w-64 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-12 right-0 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-100">
            <Building2 size={14} />
            Getting started
          </span>

          <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
            {hasActiveServices
              ? "You're one step closer!"
              : "Get your business queue-ready."}
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-emerald-100/80">
            {hasActiveServices
              ? "Your services are configured. The next step is to create your first digital queue."
              : "Set up your services and launch your first digital queue to give your customers a smoother waiting experience."}
          </p>

          <Link
            to={hasActiveServices ? "/dashboard/queues" : "/dashboard/services"}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
          >
            {hasActiveServices ? "Create your first queue" : "Set up services"}

            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Statistics */}

      <section
        aria-label="Business statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="Waiting now"
          value="—"
          description="Available after queue setup"
          icon={UsersRound}
          color="green"
        />

        <StatCard
          title="Served today"
          value="—"
          description="Available after queue setup"
          icon={CircleCheck}
          color="blue"
        />

        <StatCard
          title="Average wait time"
          value="—"
          description="Available after queue setup"
          icon={Clock3}
          color="amber"
        />

        <StatCard
          title="Active queues"
          value={openQueueCount ?? "—"}
          description="Queues accepting customers"
          icon={ListOrdered}
          color="purple"
        />
      </section>

      {/* Setup and quick actions */}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {isServiceProgressKnown && isQueueProgressKnown ? (
          <SetupChecklist
            hasBusiness={true}
            hasServices={hasActiveServices}
            hasQueues={hasQueues}
          />
        ) : servicesQuery.isError || queuesQuery.isError ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">
              Unable to retrieve setup progress.
            </p>

            <button
              type="button"
              onClick={() => {
                void servicesQuery.refetch();
                void queuesQuery.refetch();
              }}
              className="mt-2 text-sm font-medium text-emerald-600"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Checking setup progress...</p>
          </div>
        )}

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900">Quick actions</h2>

          <p className="mt-2 text-sm text-gray-500">
            Easily access your business tools.
          </p>

          <div className="mt-6 space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.path}
                  to={action.path}
                  className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {action.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      {action.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={17}
                    className="shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-700"
                  />
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent activity */}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-gray-900">Recent activity</h2>

        <p className="mt-2 text-sm text-gray-500">
          Keep track of what's happening in your workspace.
        </p>

        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
            <History size={30} />
          </div>

          <h3 className="mt-5 text-sm font-semibold text-gray-900">
            Activity tracking is coming soon
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
            Queue activity, customer interactions and business updates will
            appear here once activity tracking is available.
          </p>
        </div>
      </section>

      {/* Footer */}

      <footer className="flex flex-col gap-2 pb-2 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} QueueLess.</span>

        <span>Your time matters. Skip the waiting, not your turn.</span>
      </footer>
    </motion.div>
  );
};

export default DashboardPage;
