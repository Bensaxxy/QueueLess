
interface QueueSkeletonProps {
  count?: number;
}

export default function QueueSkeleton({
  count = 6,
}: QueueSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading queues"
      className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
    >
      {Array.from({
        length: count,
      }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse space-y-5 rounded-2xl border border-gray-200 bg-white p-5"
        >
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-gray-100" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-gray-100" />

              <div className="h-3 w-1/2 rounded bg-gray-100" />
            </div>

            <div className="h-6 w-16 rounded-full bg-gray-100" />
          </div>

          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-gray-100" />

            <div className="h-3 w-2/3 rounded bg-gray-100" />
          </div>

          <div className="space-y-3">
            <div className="h-3 w-1/2 rounded bg-gray-100" />

            <div className="h-2 w-full rounded-full bg-gray-100" />
          </div>

          <div className="flex gap-2">
            <div className="h-7 w-24 rounded-lg bg-gray-100" />

            <div className="h-7 w-28 rounded-lg bg-gray-100" />
          </div>

          <div className="border-t border-gray-100 pt-4">
            <div className="h-10 w-full rounded-xl bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
