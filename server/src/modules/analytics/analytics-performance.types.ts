import type { Types } from "mongoose";

import type {
  AnalyticsAggregationScope,
  AnalyticsDateWindow,
  AnalyticsGroupBy,
  AnalyticsSortField,
  AnalyticsSortOrder,
  AnalyticsDurationAggregation,
  AnalyticsPerformanceItem,
} from "./analytics.types";

// --------------------------------------------------
// Performance aggregation options
// --------------------------------------------------

export interface AnalyticsPerformanceAggregationOptions {
  scope: AnalyticsAggregationScope;

  window: AnalyticsDateWindow;

  groupBy: AnalyticsGroupBy;
}

// --------------------------------------------------
// Supported resource grouping fields
// --------------------------------------------------

export type AnalyticsPerformanceGroupField = "queueId" | "serviceId";

// --------------------------------------------------
// Grouped event count
// --------------------------------------------------

export interface AnalyticsGroupedCountAggregation {
  _id: Types.ObjectId;

  count: number;
}

// --------------------------------------------------
// Grouped duration aggregation
// --------------------------------------------------

export interface AnalyticsGroupedDurationAggregation extends AnalyticsDurationAggregation {
  _id: Types.ObjectId;
}

// --------------------------------------------------
// Raw performance aggregation result
// --------------------------------------------------

export interface AnalyticsPerformanceAggregation {
  totalTickets: AnalyticsGroupedCountAggregation[];

  startedTickets: AnalyticsGroupedCountAggregation[];

  completedTickets: AnalyticsGroupedCountAggregation[];

  cancelledTickets: AnalyticsGroupedCountAggregation[];

  waitingDuration: AnalyticsGroupedDurationAggregation[];

  serviceDuration: AnalyticsGroupedDurationAggregation[];

  turnaroundDuration: AnalyticsGroupedDurationAggregation[];
}

// --------------------------------------------------
// Authorized performance resource
// --------------------------------------------------

export interface AnalyticsPerformanceResource {
  id: string;

  name: string;

  isActive: boolean;
}

// --------------------------------------------------
// Performance normalization options
// --------------------------------------------------

export interface AnalyticsPerformanceNormalizationOptions {
  resources: readonly AnalyticsPerformanceResource[];

  sortBy: AnalyticsSortField;

  sortOrder: AnalyticsSortOrder;

  limit: number;
}

// --------------------------------------------------
// Normalized performance result
// --------------------------------------------------

export interface NormalizedAnalyticsPerformance {
  totalItems: number;

  items: AnalyticsPerformanceItem[];
}
