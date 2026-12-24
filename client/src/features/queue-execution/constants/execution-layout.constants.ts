export const EXECUTION_LAYOUT = {
  PAGE: "@container/execution min-w-0 w-full space-y-5 pb-8 sm:space-y-6",

  STATISTICS_GRID:
    "grid min-w-0 grid-cols-2 gap-3 @min-[640px]/execution:grid-cols-3 @min-[1200px]/execution:grid-cols-6",

  CUSTOMER_GRID:
    "grid min-w-0 grid-cols-1 items-stretch gap-4 @min-[900px]/execution:grid-cols-2",

  MOBILE_RECORDS_GRID:
    "grid min-w-0 grid-cols-1 gap-3 @min-[600px]/execution:grid-cols-2 @min-[1000px]/execution:hidden",

  DESKTOP_RECORDS: "hidden min-w-0 @min-[1000px]/execution:block",

  SECTION:
    "min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6",

  FOCUS_RING:
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
} as const;
