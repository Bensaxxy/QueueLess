type AnalyticsSkeletonVariant =
  | "page"
  | "overview"
  | "chart"
  | "table"
  | "filters";

interface AnalyticsSkeletonProps {
  variant?: AnalyticsSkeletonVariant;
}

const SkeletonBlock = ({
  className = "",
}: {
  className?: string;
}) => (
  <div
    aria-hidden="true"
    className={`rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800 ${className}`}
  />
);

export default function AnalyticsSkeleton({
  variant = "overview",
}: AnalyticsSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading analytics report"
      className="min-w-0"
    >
      {variant === "page" && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <SkeletonBlock className="h-7 w-40" />
              <SkeletonBlock className="h-4 w-64 max-w-full" />
            </div>
            <SkeletonBlock className="h-10 w-32" />
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <SkeletonBlock className="mb-5 h-4 w-36" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <SkeletonBlock className="h-3 w-20" />
                  <SkeletonBlock className="h-11 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {variant === "overview" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <SkeletonBlock className="h-3 w-24 max-w-full" />
              <SkeletonBlock className="h-8 w-28 max-w-full" />
              <SkeletonBlock className="h-3 w-20 max-w-full" />
            </div>
          ))}
        </div>
      )}

      {variant === "chart" && (
        <div className="space-y-4 py-3">
          <SkeletonBlock className="h-4 w-32" />

          <div className="flex h-56 items-end gap-2">
            {[35, 55, 42, 80, 65, 90, 72, 45].map((height, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="flex-1 rounded-t-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex justify-between gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonBlock key={index} className="h-3 w-10" />
            ))}
          </div>
        </div>
      )}

      {variant === "table" && (
        <div className="space-y-3 py-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-slate-100 pb-3 dark:border-slate-800"
            >
              <SkeletonBlock className="h-4 flex-1" />
              <SkeletonBlock className="h-4 w-12" />
              <SkeletonBlock className="h-4 w-16" />
            </div>
          ))}
        </div>
      )}

      {variant === "filters" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBlock className="h-3 w-20" />
              <SkeletonBlock className="h-11 w-full" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
