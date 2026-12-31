import {
  LayoutDashboard,
  ListOrdered,
  Layers3,
  UsersRound,
  ChartNoAxesCombined,
  Settings,
  Bell,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

export const DASHBOARD_NAVIGATION: NavigationGroup[] = [
  {
    label: "Workspace",
    items: [
      {
        label: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard,
        end: true,
      },
      {
        label: "Live queues",
        path: "/dashboard/queues",
        icon: ListOrdered,
      },
      {
        label: "Services",
        path: "/dashboard/services",
        icon: Layers3,
      },
      {
        label: "Customers",
        path: "/dashboard/customers",
        icon: UsersRound,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        label: "Analytics",
        path: "/dashboard/analytics",
        icon: ChartNoAxesCombined,
      },
      { label: "Notifications", path: "/dashboard/notifications", icon: Bell },
      {
        label: "Settings",
        path: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

export const DASHBOARD_PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/queues": "Live queues",
  "/dashboard/services": "Services",
  "/dashboard/customers": "Customers",
  "/dashboard/analytics": "Analytics",
  "/dashboard/settings": "Settings",
  "/dashboard/notifications": "Notifications",
  "/dashboard/team": "Team",
};

export const getDashboardPageTitle = (pathname: string): string => {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/dashboard";

  if (DASHBOARD_PAGE_TITLES[normalizedPath]) {
    return DASHBOARD_PAGE_TITLES[normalizedPath];
  }

  const matchingPath = Object.keys(DASHBOARD_PAGE_TITLES)
    .sort((a, b) => b.length - a.length)
    .find(
      (path) => path !== "/dashboard" && normalizedPath.startsWith(`${path}/`),
    );

  return matchingPath ? DASHBOARD_PAGE_TITLES[matchingPath] : "Dashboard";
};
