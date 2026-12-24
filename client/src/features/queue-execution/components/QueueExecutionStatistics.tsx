import {
  UsersRound,
  UserCheck,
  CircleCheck,
  UserMinus,
  CircleX,
  Ticket,
} from "lucide-react";

import ExecutionStatCard from "./ExecutionStatCard";

import { EXECUTION_LAYOUT } from "../constants/execution-layout.constants";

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
        : "No customer being served";

  const cards = [
    {
      title: "Waiting",
      value: statistics.waiting,
      description: "Waiting to be called",
      icon: UsersRound,
      color: "blue",
    },
    {
      title: "Serving",
      value: servingCount,
      description: servingDescription,
      icon: UserCheck,
      color: "emerald",
    },
    {
      title: "Completed",
      value: statistics.completed,
      description: "Successfully served",
      icon: CircleCheck,
      color: "emerald",
    },
    {
      title: "Skipped",
      value: statistics.skipped,
      description: "Currently skipped",
      icon: UserMinus,
      color: "amber",
    },
    {
      title: "Cancelled",
      value: statistics.cancelled,
      description: "Cancelled tickets",
      icon: CircleX,
      color: "red",
    },
    {
      title: "Total tickets",
      value: statistics.total,
      description: "All issued tickets",
      icon: Ticket,
      color: "purple",
    },
  ] as const;

  return (
    <section
      aria-labelledby="queue-statistics-heading"
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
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

        <span className="shrink-0 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500">
          All time
        </span>
      </div>

      <div className={EXECUTION_LAYOUT.STATISTICS_GRID}>
        {cards.map((card) => (
          <ExecutionStatCard key={card.title} {...card} />
        ))}
      </div>
    </section>
  );
}
