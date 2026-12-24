import {
  ListOrdered,
  BriefcaseBusiness,
  UsersRound,
  ChartNoAxesCombined,
  Settings,
  ArrowUpRight,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  APP_ROUTES,
} from "../../../routes/route.constants";

const QUICK_ACTIONS = [
  {
    id: "queues",

    title: "Manage queues",

    description:
      "Monitor and control your business queues.",

    icon: ListOrdered,

    to: APP_ROUTES.QUEUES,

    iconClassName:
      "bg-primary-50 text-primary-600  ",
  },

  {
    id: "services",

    title: "Manage services",

    description:
      "Configure the services your business offers.",

    icon: BriefcaseBusiness,

    to: APP_ROUTES.SERVICES,

    iconClassName:
      "bg-primary-50 text-primary-600  ",
  },

  {
    id: "customers",

    title: "View customers",

    description:
      "Explore customer visits across your queues.",

    icon: UsersRound,

    to: APP_ROUTES.CUSTOMERS,

    iconClassName:
      "bg-primary-50 text-primary-600  ",
  },

  {
    id: "analytics",

    title: "View analytics",

    description:
      "Understand queue and service performance.",

    icon: ChartNoAxesCombined,

    to: APP_ROUTES.ANALYTICS,

    iconClassName:
      "bg-primary-50 text-primary-600  ",
  },

  {
    id: "settings",

    title: "Business settings",

    description:
      "Update your business configuration.",

    icon: Settings,

    to: APP_ROUTES.SETTINGS,

    iconClassName:
      "bg-gray-100 text-gray-600  ",
  },
] as const;

export default function DashboardQuickActions() {
  return (
    <section
      aria-labelledby="dashboard-quick-actions"
      className="space-y-4"
    >
      <div>
        <h2
          id="dashboard-quick-actions"
          className="text-lg font-semibold text-gray-900 "
        >
          Quick actions
        </h2>

        <p className="mt-1 text-sm text-gray-500 ">
          Access frequently used business
          management features.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {QUICK_ACTIONS.map(
          (action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.id}
                to={action.to}
                className="group flex min-w-0 items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-primary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500   "
              >
                <div
                  className={`shrink-0 rounded-lg p-3 ${action.iconClassName}`}
                >
                  <Icon
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-gray-900 ">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500 ">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-gray-400 transition-colors group-hover:text-primary-600"
                />
              </Link>
            );
          },
        )}
      </div>
    </section>
  );
}