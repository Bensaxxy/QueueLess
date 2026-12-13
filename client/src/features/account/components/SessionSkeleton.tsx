
interface SessionSkeletonProps {
  count?: number;
}

const SessionSkeleton = ({
  count = 3,
}: SessionSkeletonProps) => {
  return (
    <div
      className="space-y-3"
      role="status"
      aria-label="Loading active sessions"
    >
      {Array.from(
        { length: count },
        (_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-start gap-3 rounded-xl border border-gray-200 p-4 motion-reduce:animate-none"
          >
            <div className="h-12 w-12 shrink-0 rounded-xl bg-gray-200" />

            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 rounded bg-gray-200" />

              <div className="h-3 w-1/3 rounded bg-gray-100" />

              <div className="h-3 w-1/2 rounded bg-gray-100" />

              <div className="h-3 w-3/4 rounded bg-gray-100" />
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default SessionSkeleton;
