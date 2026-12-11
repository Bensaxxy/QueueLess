import { NavLink } from "react-router-dom";

import { Building2, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";

import { cn } from "../../../lib/utils";

import { useBusiness } from "../../business/hooks/useBusiness";

import { BUSINESS_CATEGORY_LABELS } from "../../business/constants/business.constants";

import { DASHBOARD_NAVIGATION } from "../constants/navigation.constants";
import Logo from "../../../components/common/Logo";

interface DashboardSidebarProps {
  collapsed?: boolean;
  mobile?: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
  onNavigate?: () => void;
}

const DashboardSidebar = ({
  collapsed = false,
  mobile = false,
  onToggleCollapse,
  onClose,
  onNavigate,
}: DashboardSidebarProps) => {
  const { data: business } = useBusiness();

  const isCollapsed = collapsed && !mobile;

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col bg-white",
        isCollapsed ? "px-3" : "px-4",
      )}
    >
      {/* Logo */}

      <div
        className={cn(
          "flex h-20 shrink-0 items-center",
          isCollapsed ? "justify-center" : "justify-between px-2",
        )}
      >
        <Logo iconOnly={isCollapsed} />

        {mobile && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100"
          >
            <X size={21} />
          </button>
        )}
      </div>

      {/* Business identity */}

      <div
        className={cn(
          "mb-8 flex shrink-0 items-center rounded-xl border border-gray-100 bg-gray-50",
          isCollapsed ? "justify-center p-2" : "gap-3 p-3",
        )}
        title={isCollapsed ? business?.name : undefined}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-emerald-100 text-emerald-700">
          {business?.logoUrl ? (
            <img
              src={business.logoUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <Building2 size={20} />
          )}
        </div>

        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">
              {business?.name || "Your business"}
            </p>

            <p className="mt-1 truncate text-xs text-gray-500">
              {business
                ? BUSINESS_CATEGORY_LABELS[business.category]
                : "Workspace"}
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}

      <nav
        aria-label="Dashboard navigation"
        className="min-h-0 flex-1 space-y-8 overflow-y-auto"
      >
        {DASHBOARD_NAVIGATION.map((group) => (
          <div key={group.label}>
            {!isCollapsed ? (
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
                    title={isCollapsed ? item.label : undefined}
                    aria-label={item.label}
                    className={({ isActive }) =>
                      cn(
                        "group flex min-h-11 items-center rounded-xl text-sm font-medium transition-colors",
                        isCollapsed ? "justify-center px-2" : "gap-3 px-3",
                        isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900",
                      )
                    }
                  >
                    <Icon size={20} strokeWidth={1.8} className="shrink-0" />

                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse control */}

      {!mobile && (
        <div className="shrink-0 border-t border-gray-100 py-4">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex min-h-11 w-full items-center rounded-xl text-sm font-medium text-gray-500 transition hover:bg-gray-50 hover:text-gray-900",
              isCollapsed ? "justify-center" : "gap-3 px-3",
            )}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <>
                <PanelLeftClose size={20} />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      )}

      {!isCollapsed && (
        <p className="shrink-0 pb-5 text-center text-[11px] text-gray-400">
          QueueLess Workspace
        </p>
      )}
    </div>
  );
};

export default DashboardSidebar;
