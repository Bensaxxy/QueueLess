
import type {
  ReactNode,
} from "react";

import type {
  LucideIcon,
} from "lucide-react";

interface SettingsSectionProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: ReactNode;
}

const SettingsSection = ({
  title,
  description,
  icon: Icon,
  children,
}: SettingsSectionProps) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <header className="flex items-start gap-4 border-b border-gray-100 p-5 sm:p-6">
        {Icon && (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Icon
              size={21}
              strokeWidth={1.8}
            />
          </div>
        )}

        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
              {description}
            </p>
          )}
        </div>
      </header>

      <div className="p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
};

export default SettingsSection;
