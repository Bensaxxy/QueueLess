import { TicketStatus } from "../../types/enums";

import { ANALYTICS_TICKET_STATUSES } from "./analytics.constants";

import {
  calculateDurationMetric,
  calculatePercentage,
  createEmptyHistoricalMetrics,
  isValidAnalyticsCount,
} from "./analytics.utils";

import type {
  AnalyticsCountAggregation,
  AnalyticsDurationAggregation,
  AnalyticsDurationMetric,
  AnalyticsHistoricalAggregation,
  AnalyticsHistoricalMetrics,
  AnalyticsLiveActivity,
  AnalyticsStatusAggregation,
  AnalyticsStatusDistributionItem,
} from "./analytics.types";

// --------------------------------------------------
// Normalize aggregation counts
// --------------------------------------------------

export const normalizeAnalyticsCount = (value: unknown): number => {
  return isValidAnalyticsCount(value) ? value : 0;
};

// --------------------------------------------------
// Extract a count facet
// --------------------------------------------------

export const extractAnalyticsCount = (
  results: readonly AnalyticsCountAggregation[] | undefined,
): number => {
  return normalizeAnalyticsCount(results?.[0]?.count);
};

// --------------------------------------------------
// Extract a duration facet
// --------------------------------------------------

export const extractAnalyticsDuration = (
  results: readonly AnalyticsDurationAggregation[] | undefined,
): AnalyticsDurationMetric => {
  const result = results?.[0];

  if (!result) {
    return {
      averageSeconds: null,

      sampleCount: 0,
    };
  }

  return calculateDurationMetric(
    result.totalDurationMs,

    result.sampleCount,
  );
};

// --------------------------------------------------
// Normalize historical KPI aggregation
// --------------------------------------------------

export const normalizeHistoricalMetrics = (
  result: AnalyticsHistoricalAggregation | null | undefined,
): AnalyticsHistoricalMetrics => {
  if (!result) {
    return createEmptyHistoricalMetrics();
  }

  const totalTickets = extractAnalyticsCount(result.totalTickets);

  const startedTickets = extractAnalyticsCount(result.startedTickets);

  const completedTickets = extractAnalyticsCount(result.completedTickets);

  const cancelledTickets = extractAnalyticsCount(result.cancelledTickets);

  const resolvedTickets = completedTickets + cancelledTickets;

  return {
    totalTickets,

    startedTickets,

    completedTickets,

    cancelledTickets,

    resolvedTickets,

    averageWaitingTime: extractAnalyticsDuration(result.waitingDuration),

    averageServiceTime: extractAnalyticsDuration(result.serviceDuration),

    averageTurnaroundTime: extractAnalyticsDuration(result.turnaroundDuration),

    completionRate: calculatePercentage(
      completedTickets,

      resolvedTickets,
    ),

    cancellationRate: calculatePercentage(
      cancelledTickets,

      resolvedTickets,
    ),
  };
};

// --------------------------------------------------
// Convert grouped statuses into a lookup map
// --------------------------------------------------

const createStatusCountMap = (
  results: readonly AnalyticsStatusAggregation[],
): Map<TicketStatus, number> => {
  const statusCounts = new Map<TicketStatus, number>();

  for (const result of results) {
    if (!ANALYTICS_TICKET_STATUSES.includes(result._id)) {
      continue;
    }

    const existingCount = statusCounts.get(result._id) ?? 0;

    statusCounts.set(
      result._id,

      existingCount + normalizeAnalyticsCount(result.count),
    );
  }

  return statusCounts;
};

// --------------------------------------------------
// Normalize live customer activity
// --------------------------------------------------

export const normalizeLiveActivity = (
  results: readonly AnalyticsStatusAggregation[],
): AnalyticsLiveActivity => {
  const counts = createStatusCountMap(results);

  const waiting = counts.get(TicketStatus.WAITING) ?? 0;

  const called = counts.get(TicketStatus.CALLED) ?? 0;

  const inService = counts.get(TicketStatus.IN_SERVICE) ?? 0;

  const skipped = counts.get(TicketStatus.SKIPPED) ?? 0;

  return {
    waiting,

    called,

    inService,

    skipped,

    active: waiting + called + inService,
  };
};

// --------------------------------------------------
// Normalized status distribution
// --------------------------------------------------

export interface NormalizedStatusDistribution {
  totalTickets: number;

  distribution: AnalyticsStatusDistributionItem[];
}

// --------------------------------------------------
// Normalize historical ticket status distribution
// --------------------------------------------------

export const normalizeStatusDistribution = (
  results: readonly AnalyticsStatusAggregation[],
): NormalizedStatusDistribution => {
  const counts = createStatusCountMap(results);

  const totalTickets = ANALYTICS_TICKET_STATUSES.reduce(
    (total, status) => total + (counts.get(status) ?? 0),

    0,
  );

  const distribution = ANALYTICS_TICKET_STATUSES.map(
    (status): AnalyticsStatusDistributionItem => {
      const count = counts.get(status) ?? 0;

      return {
        status,

        count,

        percentage: calculatePercentage(
          count,

          totalTickets,
        ),
      };
    },
  );

  return {
    totalTickets,

    distribution,
  };
};
