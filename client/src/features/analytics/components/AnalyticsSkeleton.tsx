interface AnalyticsSkeletonProps {
  variant?: "page" | "overview" | "chart";
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800 ${className}`}
    />
  );
}

function MetricSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <SkeletonBlock className="h-3 w-28" />

        <SkeletonBlock className="h-9 w-9 rounded-lg" />
      </div>

      <SkeletonBlock className="h-8 w-24" />

      <SkeletonBlock className="h-3 w-36 max-w-full" />
    </div>
  );
}

function ChartSkeleton() {
  const heights = [35, 58, 44, 72, 65, 88, 70, 48, 63, 82, 55, 72];

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-2">
        <SkeletonBlock className="h-4 w-36" />

        <SkeletonBlock className="h-3 w-56 max-w-full" />
      </div>

      <div className="flex h-56 items-end gap-3">
        {heights.map((height, index) => (
          <div key={index} className="flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800"
              style={{
                height: `${height}%`,
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonBlock key={index} className="h-3 w-8" />
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsSkeleton({
  variant = "overview",
}: AnalyticsSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading analytics"
      className="space-y-5"
    >
      <span className="sr-only">Loading analytics...</span>

      {variant === "page" && (
        <>
          <div className="flex items-center justify-between">
            <div className="space-y-3">
              <SkeletonBlock className="h-7 w-32" />

              <SkeletonBlock className="h-4 w-48 sm:w-72" />
            </div>

            <SkeletonBlock className="h-10 w-20 sm:w-28" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <SkeletonBlock className="mb-5 h-4 w-36" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <SkeletonBlock className="h-3 w-24" />

                  <SkeletonBlock className="h-11 w-full" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {variant !== "chart" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <MetricSkeleton key={index} />
          ))}
        </div>
      )}

      <ChartSkeleton />
    </div>
  );
}
