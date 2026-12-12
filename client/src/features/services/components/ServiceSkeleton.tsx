
interface ServiceSkeletonProps {
  count?: number;
}

const ServiceSkeleton = ({
  count = 6,
}: ServiceSkeletonProps) => {
  return (
    <div
      role="status"
      aria-label="Loading services"
      className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
    >
      {Array.from(
        { length: count },
        (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
          >
            <div className="animate-pulse space-y-5 motion-reduce:animate-none">
              <div className="flex justify-between">
                <div className="h-12 w-12 rounded-xl bg-gray-100" />

                <div className="h-6 w-16 rounded-full bg-gray-100" />
              </div>

              <div className="space-y-3">
                <div className="h-4 w-3/5 rounded bg-gray-100" />

                <div className="h-3 w-full rounded bg-gray-100" />

                <div className="h-3 w-4/5 rounded bg-gray-100" />
              </div>

              <div className="h-11 rounded-lg bg-gray-100" />

              <div className="flex justify-between border-t border-gray-100 pt-4">
                <div className="h-8 w-20 rounded-lg bg-gray-100" />

                <div className="h-8 w-24 rounded-lg bg-gray-100" />
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default ServiceSkeleton;
