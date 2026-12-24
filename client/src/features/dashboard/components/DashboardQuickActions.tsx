import {
  ListOrdered,
  Layers,
  ChartNoAxesCombined,
  Settings,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  DASHBOARD_CARD_CLASS,
  DASHBOARD_ROUTES,
} from "../constants/dashboard.constants";

const QUICK_ACTIONS = [
  {
    title: "Manage queues",
    description:
      "Create and manage your customer queues.",
    icon: ListOrdered,
    to: DASHBOARD_ROUTES.QUEUES,
  },
  {
    title: "Manage services",
    description:
      "Configure your available business services.",
    icon: Layers,
    to: DASHBOARD_ROUTES.SERVICES,
  },
  {
    title: "View analytics",
    description:
      "Explore business performance and trends.",
    icon: ChartNoAxesCombined,
    to: DASHBOARD_ROUTES.ANALYTICS,
  },
  {
    title: "Business settings",
    description:
      "Manage your business information and preferences.",
    icon: Settings,
    to: DASHBOARD_ROUTES.SETTINGS,
  },
] as const;

export default function DashboardQuickActions() {
  return (
    <section
      aria-labelledby="dashboard-actions-heading"
      className="min-w-0 space-y-4"
    >
      <div>
        <h2
          id="dashboard-actions-heading"
          className="text-lg font-semibold text-slate-900 dark:text-white"
        >
          Quick actions
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Quickly access your business tools.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.to}
              to={action.to}
              className={`${DASHBOARD_CARD_CLASS} group flex items-start gap-3 transition hover:border-blue-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:border-blue-500/40`}
            >
              <div className="shrink-0 rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                <Icon
                  size={22}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {action.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {action.description}
                </p>
              </div>

              <ChevronRight
                size={17}
                aria-hidden="true"
                className="mt-1 shrink-0 text-slate-400 transition group-hover:text-blue-600 motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}