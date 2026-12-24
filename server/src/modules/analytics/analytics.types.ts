import type { Types } from "mongoose";

import type { TicketStatus } from "../../types/enums";

import {
  ANALYTICS_DATE_RANGES,
  ANALYTICS_INTERVALS,
  RESOLVED_ANALYTICS_INTERVALS,
  ANALYTICS_GROUP_BY,
  ANALYTICS_SORT_FIELDS,
  ANALYTICS_SORT_ORDERS,
} from "./analytics.constants";

// --------------------------------------------------
// Analytics filter types
// --------------------------------------------------

export type AnalyticsDateRange = (typeof ANALYTICS_DATE_RANGES)[number];

export type AnalyticsInterval = (typeof ANALYTICS_INTERVALS)[number];

export type ResolvedAnalyticsInterval =
  (typeof RESOLVED_ANALYTICS_INTERVALS)[number];

export type AnalyticsGroupBy = (typeof ANALYTICS_GROUP_BY)[number];

export type AnalyticsSortField = (typeof ANALYTICS_SORT_FIELDS)[number];

export type AnalyticsSortOrder = (typeof ANALYTICS_SORT_ORDERS)[number];

// --------------------------------------------------
// Request query types
// --------------------------------------------------

export interface AnalyticsQuery {
  range: AnalyticsDateRange;

  timezone: string;

  startDate?: string;

  endDate?: string;

  queueId?: string;

  serviceId?: string;
}

export interface AnalyticsTrendsQuery extends AnalyticsQuery {
  interval: AnalyticsInterval;
}

export interface AnalyticsComparisonQuery extends AnalyticsQuery {
  sortBy: AnalyticsSortField;

  sortOrder: AnalyticsSortOrder;

  limit: number;
}

// --------------------------------------------------
// Internal date range types
// --------------------------------------------------

export interface AnalyticsDateWindow {
  start: Date;

  endExclusive: Date;
}

export interface ResolvedAnalyticsDateRange {
  range: AnalyticsDateRange;

  timezone: string;

  current: AnalyticsDateWindow;

  previous: AnalyticsDateWindow;

  calendarDays: number;

  isPartialPeriod: boolean;

  generatedAt: Date;
}

// --------------------------------------------------
// Serialized reporting periods
// --------------------------------------------------

export interface AnalyticsPeriodResponse {
  startDate: string;

  endDateExclusive: string;
}

export interface AnalyticsMetadata {
  range: AnalyticsDateRange;

  timezone: string;

  currentPeriod: AnalyticsPeriodResponse;

  previousPeriod: AnalyticsPeriodResponse;

  calendarDays: number;

  isPartialPeriod: boolean;

  queueId: string | null;

  serviceId: string | null;

  generatedAt: string;
}

// --------------------------------------------------
// Duration metrics
// --------------------------------------------------

export interface AnalyticsDurationMetric {
  averageSeconds: number | null;

  sampleCount: number;
}

// --------------------------------------------------
// Historical performance metrics
// --------------------------------------------------

export interface AnalyticsHistoricalMetrics {
  totalTickets: number;

  startedTickets: number;

  completedTickets: number;

  cancelledTickets: number;

  resolvedTickets: number;

  averageWaitingTime: AnalyticsDurationMetric;

  averageServiceTime: AnalyticsDurationMetric;

  averageTurnaroundTime: AnalyticsDurationMetric;

  completionRate: number | null;

  cancellationRate: number | null;
}

// --------------------------------------------------
// Current customer activity
// --------------------------------------------------

export interface AnalyticsLiveActivity {
  waiting: number;

  called: number;

  inService: number;

  skipped: number;

  active: number;
}

// --------------------------------------------------
// Current queue statistics
// --------------------------------------------------

export interface AnalyticsQueueSummary {
  total: number;

  open: number;

  paused: number;

  closed: number;

  archived: number;
}

// --------------------------------------------------
// Previous period comparisons
// --------------------------------------------------

export type AnalyticsMetricDirection =
  | "increase"
  | "decrease"
  | "unchanged"
  | "unavailable";

export interface AnalyticsMetricComparison {
  current: number | null;

  previous: number | null;

  difference: number | null;

  percentageChange: number | null;

  direction: AnalyticsMetricDirection;
}

export interface AnalyticsComparisons {
  totalTickets: AnalyticsMetricComparison;

  startedTickets: AnalyticsMetricComparison;

  completedTickets: AnalyticsMetricComparison;

  cancelledTickets: AnalyticsMetricComparison;

  averageWaitingTime: AnalyticsMetricComparison;

  averageServiceTime: AnalyticsMetricComparison;

  averageTurnaroundTime: AnalyticsMetricComparison;

  completionRate: AnalyticsMetricComparison;

  cancellationRate: AnalyticsMetricComparison;
}

// --------------------------------------------------
// Analytics overview response
// --------------------------------------------------

export interface AnalyticsOverviewResponse {
  metadata: AnalyticsMetadata;

  metrics: AnalyticsHistoricalMetrics;

  previousMetrics: AnalyticsHistoricalMetrics;

  comparisons: AnalyticsComparisons;

  liveActivity: AnalyticsLiveActivity;

  queues: AnalyticsQueueSummary;
}

// --------------------------------------------------
// Internal reporting buckets
// --------------------------------------------------

export interface AnalyticsReportingBucket {
  key: string;

  start: Date;

  endExclusive: Date;

  label: string;
}

// --------------------------------------------------
// Trend data
// --------------------------------------------------

export interface AnalyticsTrendPoint {
  key: string;

  label: string;

  startDate: string;

  endDateExclusive: string;

  totalTickets: number;

  startedTickets: number;

  completedTickets: number;

  cancelledTickets: number;

  averageWaitingTime: AnalyticsDurationMetric;

  averageServiceTime: AnalyticsDurationMetric;

  averageTurnaroundTime: AnalyticsDurationMetric;
}

export interface AnalyticsTrendsResponse {
  metadata: AnalyticsMetadata;

  interval: ResolvedAnalyticsInterval;

  points: AnalyticsTrendPoint[];
}

// --------------------------------------------------
// Ticket status distribution
// --------------------------------------------------

export interface AnalyticsStatusDistributionItem {
  status: TicketStatus;

  count: number;

  percentage: number | null;
}

export interface AnalyticsStatusDistributionResponse {
  metadata: AnalyticsMetadata;

  basis: "arrival_cohort_current_status";

  totalTickets: number;

  distribution: AnalyticsStatusDistributionItem[];
}

// --------------------------------------------------
// Queue and service performance
// --------------------------------------------------

export interface AnalyticsPerformanceItem {
  id: string;

  name: string;

  isActive: boolean;

  metrics: AnalyticsHistoricalMetrics;
}

export interface AnalyticsPerformanceResponse {
  metadata: AnalyticsMetadata;

  groupBy: AnalyticsGroupBy;

  sortBy: AnalyticsSortField;

  sortOrder: AnalyticsSortOrder;

  limit: number;

  totalItems: number;

  items: AnalyticsPerformanceItem[];
}

// --------------------------------------------------
// Peak customer arrival hours
// --------------------------------------------------

export interface AnalyticsPeakHourItem {
  hour: number;

  label: string;

  totalTickets: number;

  percentage: number | null;
}

export interface AnalyticsPeakHoursResponse {
  metadata: AnalyticsMetadata;

  totalTickets: number;

  peakHour: AnalyticsPeakHourItem | null;

  hours: AnalyticsPeakHourItem[];
}

// --------------------------------------------------
// Lightweight business dashboard response
// --------------------------------------------------

export interface AnalyticsDashboardResponse {
  metadata: AnalyticsMetadata;

  metrics: AnalyticsHistoricalMetrics;

  comparisons: AnalyticsComparisons;

  liveActivity: AnalyticsLiveActivity;

  queues: AnalyticsQueueSummary;
}

// --------------------------------------------------
// Raw aggregation results
// --------------------------------------------------

export interface AnalyticsCountAggregation {
  count: number;
}

export interface AnalyticsDurationAggregation {
  totalDurationMs: number;

  sampleCount: number;
}

export interface AnalyticsStatusAggregation {
  _id: TicketStatus;

  count: number;
}

export interface AnalyticsHourAggregation {
  _id: number;

  count: number;
}

export interface AnalyticsBucketCountAggregation {
  _id: Date;

  count: number;
}

export interface AnalyticsBucketDurationAggregation {
  _id: Date;

  totalDurationMs: number;

  sampleCount: number;
}

// --------------------------------------------------
// Analytics aggregation scope
// --------------------------------------------------

export interface AnalyticsAggregationScope {
  businessId: Types.ObjectId;

  queueId?: Types.ObjectId;

  serviceId?: Types.ObjectId;
}

// --------------------------------------------------
// Supported analytics event fields
// --------------------------------------------------

export type AnalyticsEventField =
  | "joinedAt"
  | "startedAt"
  | "completedAt"
  | "cancelledAt";

// --------------------------------------------------
// Supported analytics duration fields
// --------------------------------------------------

export type AnalyticsDurationField =
  | "joinedAt"
  | "queuedAt"
  | "startedAt"
  | "completedAt";

// --------------------------------------------------
// Duration aggregation configuration
// --------------------------------------------------

export interface AnalyticsDurationDefinition {
  eventField: AnalyticsEventField;

  startField: AnalyticsDurationField;

  endField: AnalyticsDurationField;

  requiredStatus?: TicketStatus;
}

// --------------------------------------------------
// Historical aggregation result
// --------------------------------------------------

export interface AnalyticsHistoricalAggregation {
  totalTickets: AnalyticsCountAggregation[];

  startedTickets: AnalyticsCountAggregation[];

  completedTickets: AnalyticsCountAggregation[];

  cancelledTickets: AnalyticsCountAggregation[];

  waitingDuration: AnalyticsDurationAggregation[];

  serviceDuration: AnalyticsDurationAggregation[];

  turnaroundDuration: AnalyticsDurationAggregation[];
}
