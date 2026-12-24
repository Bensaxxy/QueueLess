import {
  UsersRound,
  UserCheck,
  CircleCheck,
  UserMinus,
  CircleX,
  Ticket,
} from "lucide-react";

import ExecutionStatCard from "./ExecutionStatCard";

import type { QueueTicketStatistics } from "../types/queue-execution.types";

interface QueueExecutionStatisticsProps {
  statistics: QueueTicketStatistics;
}

export default function QueueExecutionStatistics({
  statistics,
}: QueueExecutionStatisticsProps) {
  const servingCount = statistics.called + statistics.inService;

  const servingDescription =
    statistics.inService > 0
      ? "Currently receiving service"
      : statistics.called > 0
        ? "Called and awaiting service"
        : "No customer being attended to";

  return (
    <section aria-labelledby="queue-statistics-heading" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="queue-statistics-heading"
            className="text-lg font-semibold text-gray-900"
          >
            Queue overview
          </h2>

          <p className="mt-1 text-sm leading-6 text-gray-500">
            Monitor customer activity and queue performance.
          </p>
        </div>

        <span className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500">
          All time
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:gap-4 2xl:grid-cols-6">
        <ExecutionStatCard
          title="Waiting"
          value={statistics.waiting}
          description="Waiting to be called"
          icon={UsersRound}
          color="blue"
        />

        <ExecutionStatCard
          title="Serving"
          value={servingCount}
          description={servingDescription}
          icon={UserCheck}
          color="emerald"
        />

        <ExecutionStatCard
          title="Completed"
          value={statistics.completed}
          description="Successfully served"
          icon={CircleCheck}
          color="emerald"
        />

        <ExecutionStatCard
          title="Skipped"
          value={statistics.skipped}
          description="Currently skipped"
          icon={UserMinus}
          color="amber"
        />

        <ExecutionStatCard
          title="Cancelled"
          value={statistics.cancelled}
          description="Cancelled tickets"
          icon={CircleX}
          color="red"
        />

        <ExecutionStatCard
          title="Total tickets"
          value={statistics.total}
          description="All issued tickets"
          icon={Ticket}
          color="purple"
        />
      </div>
    </section>
  );
}
