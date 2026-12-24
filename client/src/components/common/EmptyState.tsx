import type { ReactNode } from "react";

import { Inbox, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;

  description?: string;

  icon?: LucideIcon;

  action?: ReactNode;

  compact?: boolean;

  className?: string;
}

export default function EmptyState({
  title,

  description,

  icon: Icon = Inbox,

  action,

  compact = false,

  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${
        compact ? "min-h-40 py-6" : "min-h-[350px] py-12"
      } ${className}`}
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
        <Icon size={30} aria-hidden="true" className="text-slate-400" />
      </div>

      <div className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>

        {description && (
          <p className="max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}
