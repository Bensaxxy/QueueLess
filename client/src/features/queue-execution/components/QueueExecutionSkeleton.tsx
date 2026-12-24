export default function QueueExecutionSkeleton() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading queue management workspace"
      aria-busy="true"
    >
      <div className="animate-pulse space-y-6 motion-reduce:animate-none">
        {/* Header */}

        <div className="space-y-5">
          <div className="h-5 w-28 rounded bg-gray-200" />

          <div className="flex items-center gap-4">
            <div className="size-14 rounded-2xl bg-gray-200" />

            <div className="flex-1 space-y-3">
              <div className="h-7 w-3/5 max-w-72 rounded bg-gray-200" />

              <div className="h-4 w-4/5 max-w-96 rounded bg-gray-100" />
            </div>
          </div>

          <div className="h-3 w-40 rounded bg-gray-100" />
        </div>

        {/* Statistics */}

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="h-5 w-36 rounded bg-gray-200" />

            <div className="h-4 w-64 max-w-full rounded bg-gray-100" />
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:gap-4 2xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
              >
                <div className="size-11 rounded-xl bg-gray-100" />

                <div className="h-4 w-20 max-w-full rounded bg-gray-100" />

                <div className="h-8 w-16 rounded bg-gray-200" />

                <div className="h-3 w-full rounded bg-gray-100" />
              </div>
            ))}
          </div>
        </div>

        {/* Capacity */}

        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-gray-100" />

            <div className="flex-1 space-y-2">
              <div className="h-5 w-32 rounded bg-gray-200" />

              <div className="h-3 w-48 max-w-full rounded bg-gray-100" />
            </div>
          </div>

          <div className="h-8 w-32 rounded bg-gray-200" />

          <div className="h-3 w-full rounded-full bg-gray-100" />

          <div className="flex flex-wrap gap-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-3 w-20 rounded bg-gray-100" />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <div className="h-3 w-20 max-w-full rounded bg-gray-100" />

                <div className="h-6 w-12 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>

        {/* Customer panels */}

        <div className="grid gap-4 xl:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="h-5 w-36 rounded bg-gray-200" />

              <div className="h-10 w-24 rounded bg-gray-200" />

              <div className="h-5 w-40 rounded bg-gray-100" />

              <div className="h-4 w-28 rounded bg-gray-100" />

              <div className="h-11 w-full rounded-xl bg-gray-100" />
            </div>
          ))}
        </div>

        {/* Ticket list */}

        <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="h-6 w-36 rounded bg-gray-200" />

          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-t border-gray-100 pt-4"
            >
              <div className="size-10 shrink-0 rounded-full bg-gray-100" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-gray-200" />

                <div className="h-3 w-24 rounded bg-gray-100" />
              </div>

              <div className="h-6 w-16 rounded-full bg-gray-100" />
            </div>
          ))}
        </div>
      </div>

      <span className="sr-only">Loading queue information...</span>
    </div>
  );
}
