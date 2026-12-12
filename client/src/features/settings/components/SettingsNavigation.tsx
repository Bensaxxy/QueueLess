
import {
  Building2,
  Palette,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { cn } from "../../../lib/utils";

import type {
  SettingsTab,
} from "../types/settings.types";

interface SettingsNavigationProps {
  activeTab: SettingsTab;
  onChange: (tab: SettingsTab) => void;
  disabled?: boolean;
}

const navigationItems: {
  label: string;
  value: SettingsTab;
  icon: LucideIcon;
  available: boolean;
}[] = [
  {
    label: "Business profile",
    value: "business",
    icon: Building2,
    available: true,
  },
  {
    label: "Branding",
    value: "branding",
    icon: Palette,
    available: false,
  },
  {
    label: "Account & security",
    value: "account",
    icon: ShieldCheck,
    available: false,
  },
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

        const isActive =
          activeTab === item.value;

        return (
          <button
            key={item.value}
            type="button"
            disabled={
              disabled || !item.available
            }
            aria-current={
              isActive ? "page" : undefined
            }
            title={
              !item.available
                ? "Coming soon"
                : item.label
            }
            onClick={() =>
              onChange(item.value)
            }
            className={cn(
              "inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-4 text-sm font-medium transition",
              isActive
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-gray-500 hover:text-gray-900",
              !item.available &&
                "cursor-not-allowed opacity-50"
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
