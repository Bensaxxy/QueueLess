import {
  useId,
  type ReactNode,
} from "react";

import {
  LoaderCircle,
} from "lucide-react";

interface AnalyticsChartCardProps {
  title: string;

  description?: string;

  actions?: ReactNode;

  children: ReactNode;

  footer?: ReactNode;

  isFetching?: boolean;

  isStale?: boolean;

  className?: string;
}

export default function AnalyticsChartCard({
  title,
  description,
  actions,
  children,
  footer,
  isFetching = false,
  isStale = false,
  className = "",
}: AnalyticsChartCardProps) {
  const id = useId();

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={`${id}-title`}
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              {title}
            </h2>

            {isFetching && (
              <LoaderCircle
                size={15}
                className="motion-safe:animate-spin text-blue-500"
                aria-label="Updating chart"
              />
            )}

            {isStale && (
              <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                Last available data
              </span>
            )}
          </div>

          {description && (
            <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="shrink-0">
            {actions}
          </div>
        )}
      </div>

      <div className="mt-5 min-w-0">
        {children}
      </div>

      {footer && (
        <div className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {footer}
        </div>
      )}
    </section>
  );
}