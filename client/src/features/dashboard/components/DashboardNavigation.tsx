import { NavLink } from "react-router-dom";

import { cn } from "../../../lib/utils";

import { DASHBOARD_NAVIGATION } from "../constants/navigation.constants";

interface DashboardNavigationProps {
  collapsed?: boolean;

  onNavigate?: () => void;
}

export default function DashboardNavigation({
  collapsed = false,
  onNavigate,
}: DashboardNavigationProps) {
  return (
    <nav
      aria-label="Dashboard navigation"
      className="min-h-0 flex-1 space-y-8 overflow-y-auto"
    >
      {DASHBOARD_NAVIGATION.map((group) => (
        <div key={group.label}>
          {!collapsed ? (
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              {group.label}
            </p>
          ) : (
            <div className="mb-3 border-t border-gray-100" />
          )}

          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    cn(
                      "group flex min-h-11 items-center rounded-xl text-sm font-medium transition-colors",
                      collapsed ? "justify-center px-2" : "gap-3 px-3",
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                    )
                  }
                >
                  <Icon size={20} strokeWidth={1.8} className="shrink-0" />

                  {!collapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
