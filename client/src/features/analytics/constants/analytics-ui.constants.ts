export const ANALYTICS_UI_CONFIG = {
  MAX_CONTENT_WIDTH: 1600,
  MANUAL_REFRESH_COOLDOWN_MS: 10_000,
  REFRESH_FEEDBACK_DURATION_MS: 5_000,
  STATUS_UPDATE_INTERVAL_MS: 1_000,
} as const;

export const ANALYTICS_SECTIONS = [
  {
    id: "analytics-overview",
    label: "Overview",
  },
  {
    id: "analytics-trends",
    label: "Trends",
  },
  {
    id: "analytics-distribution",
    label: "Distribution",
  },
  {
    id: "analytics-performance",
    label: "Performance",
  },
] as const;

export type AnalyticsSectionId = (typeof ANALYTICS_SECTIONS)[number]["id"];

export const ANALYTICS_UI_CLASSES = {
  workspace: "mx-auto w-full min-w-0 max-w-[1600px] space-y-6 lg:space-y-8",

  card: "min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5",

  section: "min-w-0 scroll-mt-28 space-y-4",

  sectionHeading: "text-lg font-semibold text-slate-900 dark:text-white",

  sectionDescription:
    "mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400",

  kpiGrid:
    "grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6",

  comparisonGrid: "grid min-w-0 grid-cols-1 items-start gap-4 2xl:grid-cols-2",

  chartGrid: "grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2",

  focusRing:
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900",
} as const;
