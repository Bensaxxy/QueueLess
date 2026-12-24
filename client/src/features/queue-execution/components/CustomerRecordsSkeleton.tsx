export default function CustomerRecordsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer records"
      className="animate-pulse space-y-3 motion-reduce:animate-none"
    >
      <div className="hidden rounded-xl border border-gray-200 xl:block">
        <div className="grid grid-cols-5 gap-5 rounded-t-xl bg-gray-50 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-4 w-20 max-w-full rounded bg-gray-200"
            />
          ))}
        </div>

        <div className="divide-y divide-gray-100">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-5 items-center gap-5 p-4"
            >
              <div className="h-7 w-16 max-w-full rounded-lg bg-gray-100" />

              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-gray-200" />

                <div className="h-3 w-24 max-w-full rounded bg-gray-100" />
              </div>

              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-gray-100" />

                <div className="h-3 w-12 rounded bg-gray-100" />
              </div>

              <div className="h-6 w-20 max-w-full rounded-full bg-gray-100" />

              <div className="h-4 w-24 max-w-full rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-xl border border-gray-200 p-4"
          >
            <div className="flex justify-between gap-3">
              <div className="h-7 w-16 rounded-lg bg-gray-100" />

              <div className="h-6 w-20 rounded-full bg-gray-100" />
            </div>

            <div className="h-5 w-40 max-w-full rounded bg-gray-200" />

            <div className="h-4 w-32 max-w-full rounded bg-gray-100" />

            <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
              <div className="h-8 rounded bg-gray-100" />

              <div className="h-8 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
