import {
  LayoutDashboard,
  ListOrdered,
  BriefcaseBusiness,
  UsersRound,
  ChartNoAxesCombined,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { APP_ROUTES } from "./route.constants";

interface DashboardNavigationItem {
  id: string;

  label: string;

  to: string;

  icon: LucideIcon;

  end?: boolean;
}

interface DashboardNavigationGroup {
  id: string;

  label: string;

  items: readonly DashboardNavigationItem[];
}

export const DASHBOARD_NAVIGATION = [
  {
    id: "workspace",

    label: "Workspace",

    items: [
      {
        id: "dashboard",

        label: "Dashboard",

        to: APP_ROUTES.DASHBOARD,

        icon: LayoutDashboard,

        end: true,
      },

      {
        id: "queues",

        label: "Queues",

        to: APP_ROUTES.QUEUES,

        icon: ListOrdered,
      },

      {
        id: "services",

        label: "Services",

        to: APP_ROUTES.SERVICES,

        icon: BriefcaseBusiness,
      },

      {
        id: "customers",

        label: "Customers",

        to: APP_ROUTES.CUSTOMERS,

        icon: UsersRound,
      },

      {
        id: "analytics",

        label: "Analytics",

        to: APP_ROUTES.ANALYTICS,

        icon: ChartNoAxesCombined,
      },
    ],
  },

  {
    id: "preferences",

    label: "Preferences",

    items: [
      {
        id: "settings",

        label: "Settings",

        to: APP_ROUTES.SETTINGS,

        icon: Settings,
      },
    ],
  },
] satisfies readonly DashboardNavigationGroup[];
