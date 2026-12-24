import { useAccessibleQueryData } from "../../../hooks/useAccessibleQueryData";

import { ANALYTICS_CONFIG } from "../constants/analytics.constants";

import type { useAnalyticsFilters } from "../hooks/useAnalyticsFilters";

import { useAnalyticsPerformance } from "../hooks/useAnalyticsPerformance";

import { useAnalyticsQueuePerformance } from "../hooks/useAnalyticsQueuePerformance";

import { useAnalyticsServicePerformance } from "../hooks/useAnalyticsServicePerformance";

import AnalyticsPerformanceCard from "./performance/AnalyticsPerformanceCard";

interface AnalyticsPerformanceSectionProps {
  businessId: string;

  filters: ReturnType<typeof useAnalyticsFilters>;

  remainingCooldownSeconds?: number;

  onRetry?: () => void;
}

export default function AnalyticsPerformanceSection({
  businessId,
  filters,
  remainingCooldownSeconds = 0,
  onRetry,
}: AnalyticsPerformanceSectionProps) {
  const queueController = useAnalyticsPerformance({
    state: filters.queuePerformance,
    comparisonQuery: filters.queuePerformanceQuery,
    onChange: filters.updateQueuePerformance,
    onReset: () => {
      filters.updateQueuePerformance({
        sortBy: ANALYTICS_CONFIG.DEFAULT_SORT_BY,
        sortOrder: ANALYTICS_CONFIG.DEFAULT_SORT_ORDER,
        limit: ANALYTICS_CONFIG.DEFAULT_COMPARISON_LIMIT,
      });
    },
  });

  const serviceController = useAnalyticsPerformance({
    state: filters.servicePerformance,
    comparisonQuery: filters.servicePerformanceQuery,
    onChange: filters.updateServicePerformance,
    onReset: () => {
      filters.updateServicePerformance({
        sortBy: ANALYTICS_CONFIG.DEFAULT_SORT_BY,
        sortOrder: ANALYTICS_CONFIG.DEFAULT_SORT_ORDER,
        limit: ANALYTICS_CONFIG.DEFAULT_COMPARISON_LIMIT,
      });
    },
  });

  const queuePerformanceQuery = useAnalyticsQueuePerformance(
    businessId,
    queueController.comparisonQuery,
  );

  const servicePerformanceQuery = useAnalyticsServicePerformance(
    businessId,
    serviceController.comparisonQuery,
  );

  const queueAccessibleData = useAccessibleQueryData(queuePerformanceQuery);

  const serviceAccessibleData = useAccessibleQueryData(servicePerformanceQuery);

  const handleQueueRetry = () => {
    if (
      queuePerformanceQuery.isFetching ||
      queuePerformanceQuery.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void queuePerformanceQuery.refetch();
  };

  const handleServiceRetry = () => {
    if (
      servicePerformanceQuery.isFetching ||
      servicePerformanceQuery.isPaused ||
      remainingCooldownSeconds > 0
    ) {
      return;
    }

    if (onRetry) {
      onRetry();
      return;
    }

    void servicePerformanceQuery.refetch();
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
          className="text-lg font-semibold text-gray-900 "
        >
          Operational performance
        </h2>

        <p className="mt-1 text-sm leading-relaxed text-gray-500 ">
          Compare queues and services to identify operational strengths,
          customer waiting patterns and areas for improvement.
        </p>
      </div>

      {/* Performance reports */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 2xl:grid-cols-2">
        <AnalyticsPerformanceCard
          resourceType="queue"
          controller={queueController}
          data={queueAccessibleData.data}
          error={queuePerformanceQuery.error}
          isPending={queuePerformanceQuery.isPending}
          isFetching={queuePerformanceQuery.isFetching}
          isError={queuePerformanceQuery.isError}
          isPaused={queuePerformanceQuery.isPaused}
          remainingCooldownSeconds={remainingCooldownSeconds}
          onRetry={handleQueueRetry}
        />

        <AnalyticsPerformanceCard
          resourceType="service"
          controller={serviceController}
          data={serviceAccessibleData.data}
          error={servicePerformanceQuery.error}
          isPending={servicePerformanceQuery.isPending}
          isFetching={servicePerformanceQuery.isFetching}
          isError={servicePerformanceQuery.isError}
          isPaused={servicePerformanceQuery.isPaused}
          remainingCooldownSeconds={remainingCooldownSeconds}
          onRetry={handleServiceRetry}
        />
      </div>
    </section>
  );
}
