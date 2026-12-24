import {
  DASHBOARD_CARD_CLASS,
} from "../constants/dashboard.constants";

function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-slate-200 motion-safe:animate-pulse dark:bg-slate-800 ${className}`}
    />
  );
}

export default function DashboardReportingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading business dashboard"
      className="space-y-6"
    >
      <SkeletonBlock className="h-4 w-48 max-w-full" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className={`${DASHBOARD_CARD_CLASS} space-y-4`}
          >
            <div className="flex items-center justify-between gap-3">
              <SkeletonBlock className="h-4 w-24" />

              <SkeletonBlock className="h-10 w-10" />
            </div>

            <SkeletonBlock className="h-8 w-28" />

            <SkeletonBlock className="h-3 w-24" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {Array.from({
          length: 2,
        }).map((_, index) => (
          <div
            key={index}
            className={`${DASHBOARD_CARD_CLASS} space-y-5`}
          >
            <SkeletonBlock className="h-5 w-40" />

            <SkeletonBlock className="h-20 w-full" />

            <div className="grid grid-cols-2 gap-3">
              {Array.from({
                length: 4,
              }).map((_, itemIndex) => (
                <SkeletonBlock
                  key={itemIndex}
                  className="h-16 w-full"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}