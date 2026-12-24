import type { AnalyticsQuery } from "../types/analytics.types";

import { useAnalyticsPerformance } from "../hooks/useAnalyticsPerformance";

import { useAnalyticsQueuePerformance } from "../hooks/useAnalyticsQueuePerformance";

import { useAnalyticsServicePerformance } from "../hooks/useAnalyticsServicePerformance";

import AnalyticsPerformanceCard from "./performance/AnalyticsPerformanceCard";

interface AnalyticsPerformanceSectionProps {
  businessId: string;

  query: AnalyticsQuery;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

export default function AnalyticsPerformanceSection({
  businessId,
  query,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsPerformanceSectionProps) {
  // Independent comparison controls

  const queueController = useAnalyticsPerformance(query);

  const serviceController = useAnalyticsPerformance(query);

  // Queue performance request

  const queuePerformance = useAnalyticsQueuePerformance(
    businessId,
    queueController.comparisonQuery,
  );

  // Service performance request

  const servicePerformance = useAnalyticsServicePerformance(
    businessId,
    serviceController.comparisonQuery,
  );

  const handleQueueRetry = () => {
    if (
      queuePerformance.isFetching ||
      queuePerformance.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void queuePerformance.refetch();
  };

  const handleServiceRetry = () => {
    if (
      servicePerformance.isFetching ||
      servicePerformance.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void servicePerformance.refetch();
  };

  return (
    <section
      aria-labelledby="analytics-performance-heading"
      className="min-w-0 space-y-4"
    >
      {/* Section heading */}

      <div>
        <h2
          id="analytics-performance-heading"
          className="text-lg font-semibold text-slate-900 dark:text-white"
        >
          Operational performance
        </h2>

        <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Compare queues and services to identify operational strengths,
          customer waiting patterns and areas for improvement.
        </p>
      </div>

      {/* Performance reports */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 2xl:grid-cols-2">
        <AnalyticsPerformanceCard
          resourceType="queue"
          controller={queueController}
          data={queuePerformance.data}
          error={queuePerformance.error}
          isPending={queuePerformance.isPending}
          isFetching={queuePerformance.isFetching}
          isError={queuePerformance.isError}
          isPaused={queuePerformance.isPaused}
          remainingCooldownSeconds={remainingCooldownSeconds}
          onRetry={handleQueueRetry}
        />

        <AnalyticsPerformanceCard
          resourceType="service"
          controller={serviceController}
          data={servicePerformance.data}
          error={servicePerformance.error}
          isPending={servicePerformance.isPending}
          isFetching={servicePerformance.isFetching}
          isError={servicePerformance.isError}
          isPaused={servicePerformance.isPaused}
          remainingCooldownSeconds={remainingCooldownSeconds}
          onRetry={handleServiceRetry}
        />
      </div>
    </section>
  );
}
