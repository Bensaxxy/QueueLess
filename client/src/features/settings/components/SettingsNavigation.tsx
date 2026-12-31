import { Bell, Building2, Palette, ShieldCheck, Moon, type LucideIcon } from "lucide-react";

import { cn } from "../../../lib/utils";

import type { SettingsTab } from "../types/settings.types";

interface SettingsNavigationProps {
  activeTab: SettingsTab;

  onChange: (tab: SettingsTab) => void;

  disabled?: boolean;
}

const navigationItems: {
  label: string;
  value: SettingsTab;
  icon: LucideIcon;
}[] = [
  {
    label: "Business profile",
    value: "business",
    icon: Building2,
  },
  {
    label: "Branding",
    value: "branding",
    icon: Palette,
  },
  {
    label: "Account & security",
    value: "account",
    icon: ShieldCheck,
  },
  { label: "Notifications", value: "notifications", icon: Bell },
  { label: "Appearance", value: "appearance", icon: Moon },
];

const SettingsNavigation = ({
  activeTab,
  onChange,
  disabled = false,
}: SettingsNavigationProps) => {
  return (
    <nav
      aria-label="Settings navigation"
      className="flex gap-2 overflow-x-auto border-b border-gray-200"
    >
      {navigationItems.map((item) => {
        const Icon = item.icon;

        const isActive = activeTab === item.value;

        return (
          <button
            key={item.value}
            type="button"
            disabled={disabled && item.value !== "account" && item.value !== "notifications" && item.value !== "appearance"}
            aria-current={isActive ? "page" : undefined}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-4 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
              isActive
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-gray-500 hover:text-gray-900",
            )}
          >
            <Icon size={18} />

            {item.label}
          </button>
        );
      })}
    </nav>
  );
};

export default SettingsNavigation;
