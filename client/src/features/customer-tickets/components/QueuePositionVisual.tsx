
import {
  UserRound,
  UsersRound,
} from "lucide-react";

interface QueuePositionVisualProps {
  peopleAhead: number;
}

const MAX_VISIBLE_CUSTOMERS = 4;

const QueuePositionVisual = ({
  peopleAhead,
}: QueuePositionVisualProps) => {
  const safeCount = Math.max(
    0,
    Math.floor(peopleAhead)
  );

  const visibleCustomers = Math.min(
    safeCount,
    MAX_VISIBLE_CUSTOMERS
  );

  const remainingCustomers =
    safeCount - visibleCustomers;

  return (
    <section
      aria-label={`Your queue position. ${safeCount} people ahead of you.`}
      className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <UsersRound className="size-4 text-emerald-600" />

        <h3 className="text-sm font-semibold text-gray-900">
          Your place in the queue
        </h3>
      </div>

      <div
        aria-hidden="true"
        className="mt-5 flex flex-wrap items-start justify-center gap-2.5 sm:gap-3"
      >
        {Array.from({
          length: visibleCustomers,
        }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex size-9 items-center justify-center rounded-full bg-gray-100 sm:size-10">
              <UserRound className="size-4 text-gray-400" />
            </div>

            <span className="text-xs text-gray-400">
              {index + 1}
            </span>
          </div>
        ))}

        {remainingCustomers > 0 && (
          <div className="flex flex-col items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-gray-100 px-1 sm:size-10">
              <span className="text-xs font-semibold text-gray-600">
                +{remainingCustomers}
              </span>
            </div>

            <span className="text-xs text-gray-400">
              More
            </span>
          </div>
        )}

        <div className="flex flex-col items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-full bg-emerald-600 ring-4 ring-emerald-50 sm:size-10">
            <UserRound className="size-4 text-white" />
          </div>

          <span className="text-xs font-semibold text-emerald-700">
            You
          </span>
        </div>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-gray-500">
        {safeCount === 0
          ? "You're next in line. Please stay ready."
          : `${safeCount} ${
              safeCount === 1
                ? "person is"
                : "people are"
            } ahead of you.`}
      </p>
    </section>
  );
};

export default QueuePositionVisual;
