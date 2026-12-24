import {
  ChartNoAxesCombined,
  type LucideIcon,
} from "lucide-react";

interface AnalyticsChartEmptyStateProps {
  title?: string;

  description?: string;

  icon?: LucideIcon;

  height?: number;
}

export default function AnalyticsChartEmptyState({
  title = "No chart data",
  description =
    "There is no activity for the selected reporting period.",
  icon: Icon = ChartNoAxesCombined,
  height = 280,
}: AnalyticsChartEmptyStateProps) {
  return (
    <div
      role="status"
      style={{ minHeight: height }}
      className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 px-5 py-8 text-center dark:border-slate-800"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icon
          size={26}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}