import type {
  AnalyticsAggregationScope,
  AnalyticsDateWindow,
  AnalyticsBucketCountAggregation,
  AnalyticsBucketDurationAggregation,
  ResolvedAnalyticsInterval,
} from "./analytics.types";

// --------------------------------------------------
// Trend aggregation configuration
// --------------------------------------------------

export interface AnalyticsTrendAggregationOptions {
  scope: AnalyticsAggregationScope;

  window: AnalyticsDateWindow;

  timezone: string;

  interval: ResolvedAnalyticsInterval;
}

// --------------------------------------------------
// Reporting bucket configuration
// --------------------------------------------------

export interface AnalyticsTrendBucketOptions {
  timezone: string;

  interval: ResolvedAnalyticsInterval;
}

// --------------------------------------------------
// Raw MongoDB trend aggregation result
// --------------------------------------------------

export interface AnalyticsTrendsAggregation {
  totalTickets: AnalyticsBucketCountAggregation[];

  startedTickets: AnalyticsBucketCountAggregation[];

  completedTickets: AnalyticsBucketCountAggregation[];

  cancelledTickets: AnalyticsBucketCountAggregation[];

  waitingDuration: AnalyticsBucketDurationAggregation[];

  serviceDuration: AnalyticsBucketDurationAggregation[];

  turnaroundDuration: AnalyticsBucketDurationAggregation[];
}

// --------------------------------------------------
// Internal duration totals
// --------------------------------------------------

export interface AnalyticsTrendDurationTotals {
  totalDurationMs: number;

  sampleCount: number;
}

// --------------------------------------------------
// Normalized aggregation lookup maps
// --------------------------------------------------

export interface AnalyticsTrendLookupMaps {
  totalTickets: Map<string, number>;

  startedTickets: Map<string, number>;

  completedTickets: Map<string, number>;

  cancelledTickets: Map<string, number>;

  waitingDuration: Map<string, AnalyticsTrendDurationTotals>;

  serviceDuration: Map<string, AnalyticsTrendDurationTotals>;

  turnaroundDuration: Map<string, AnalyticsTrendDurationTotals>;
}
