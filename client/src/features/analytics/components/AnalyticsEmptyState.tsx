import { ChartNoAxesCombined, FilterX, Database } from "lucide-react";

type AnalyticsEmptyStateVariant =
  | "activity"
  | "filtered"
  | "measurement"
  | "resources";

interface AnalyticsEmptyStateProps {
  variant?: AnalyticsEmptyStateVariant;

  title?: string;

  description?: string;

  onResetFilters?: () => void;
}

const EMPTY_STATE_CONTENT = {
  activity: {
    icon: ChartNoAxesCombined,

    title: "No activity recorded",

    description:
      "There is no recorded ticket activity for the selected reporting period.",
  },

  filtered: {
    icon: FilterX,

    title: "No matching activity",

    description:
      "Try selecting a different reporting period or changing your resource filters.",
  },

  measurement: {
    icon: ChartNoAxesCombined,

    title: "No measurements available",

    description:
      "There are not enough eligible records to calculate this metric.",
  },

  resources: {
    icon: Database,

    title: "No matching resources",

    description:
      "There are no eligible queues or services for the selected filters.",
  },
} as const;

export default function AnalyticsEmptyState({
  variant = "activity",
  title,
  description,
  onResetFilters,
}: AnalyticsEmptyStateProps) {
  const content = EMPTY_STATE_CONTENT[variant];

  const Icon = content.icon;

  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
        <Icon size={26} aria-hidden="true" />
      </div>

      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        {title ?? content.title}
      </h3>

      <p className="max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description ?? content.description}
      </p>

      {onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-1 inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Reset filters
        </button>
      )}
    </div>
  );
}
