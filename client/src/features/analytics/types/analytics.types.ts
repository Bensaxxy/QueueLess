import type { TicketStatus } from "../../customer-tickets/types/customer-ticket.types";

// --------------------------------------------------
// Analytics date ranges
// --------------------------------------------------

export type AnalyticsDateRange =
  | "today"
  | "yesterday"
  | "last_7_days"
  | "last_30_days"
  | "last_90_days"
  | "this_month"
  | "last_month"
  | "this_year"
  | "custom";

// --------------------------------------------------
// Reporting intervals
// --------------------------------------------------

export type AnalyticsInterval = "auto" | "hour" | "day" | "week" | "month";

export type ResolvedAnalyticsInterval = Exclude<AnalyticsInterval, "auto">;

// --------------------------------------------------
// Performance comparison
// --------------------------------------------------

export type AnalyticsGroupBy = "queue" | "service";

export type AnalyticsSortField =
  | "totalTickets"
  | "completedTickets"
  | "cancelledTickets"
  | "averageWaitingTime"
  | "averageServiceTime"
  | "averageTurnaroundTime"
  | "completionRate";

export type AnalyticsSortOrder = "asc" | "desc";

// --------------------------------------------------
// Shared analytics query parameters
// --------------------------------------------------

export interface AnalyticsQuery {
  range: AnalyticsDateRange;

  timezone: string;

  startDate?: string;

  endDate?: string;

  queueId?: string;

  serviceId?: string;
}

// --------------------------------------------------
// Trends query parameters
// --------------------------------------------------

export interface AnalyticsTrendsQuery extends AnalyticsQuery {
  interval: AnalyticsInterval;
}

// --------------------------------------------------
// Performance comparison query parameters
// --------------------------------------------------

export interface AnalyticsComparisonQuery extends AnalyticsQuery {
  sortBy: AnalyticsSortField;

  sortOrder: AnalyticsSortOrder;

  limit: number;
}

// --------------------------------------------------
// Reporting period
// --------------------------------------------------

export interface AnalyticsPeriod {
  startDate: string;

  endDateExclusive: string;
}

// --------------------------------------------------
// Analytics response metadata
// --------------------------------------------------

export interface AnalyticsMetadata {
  range: AnalyticsDateRange;

  timezone: string;

  currentPeriod: AnalyticsPeriod;

  previousPeriod: AnalyticsPeriod;

  calendarDays: number;

  isPartialPeriod: boolean;

  queueId: string | null;

  serviceId: string | null;

  generatedAt: string;
}

// --------------------------------------------------
// Duration metric
// --------------------------------------------------

export interface AnalyticsDurationMetric {
  averageSeconds: number | null;

  sampleCount: number;
}

// --------------------------------------------------
// Historical analytics metrics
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
// Live customer activity
// --------------------------------------------------

export interface AnalyticsLiveActivity {
  waiting: number;

  called: number;

  inService: number;

  skipped: number;

  active: number;
}

// --------------------------------------------------
// Queue summary
// --------------------------------------------------

export interface AnalyticsQueueSummary {
  total: number;

  open: number;

  paused: number;

  closed: number;

  archived: number;
}

// --------------------------------------------------
// Metric comparison direction
// --------------------------------------------------

export type AnalyticsMetricDirection =
  | "increase"
  | "decrease"
  | "unchanged"
  | "unavailable";

// --------------------------------------------------
// Individual metric comparison
// --------------------------------------------------

export interface AnalyticsMetricComparison {
  current: number | null;

  previous: number | null;

  difference: number | null;

  percentageChange: number | null;

  direction: AnalyticsMetricDirection;
}

// --------------------------------------------------
// Previous-period comparisons
// --------------------------------------------------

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
// Analytics trend point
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

// --------------------------------------------------
// Analytics trends response
// --------------------------------------------------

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
// Business dashboard analytics
// --------------------------------------------------

export interface AnalyticsDashboardResponse {
  metadata: AnalyticsMetadata;

  metrics: AnalyticsHistoricalMetrics;

  comparisons: AnalyticsComparisons;

  liveActivity: AnalyticsLiveActivity;

  queues: AnalyticsQueueSummary;
}

// --------------------------------------------------
// Analytics metric identifiers
// --------------------------------------------------

export type AnalyticsMetricKey = keyof AnalyticsComparisons;

export type AnalyticsCountMetricKey =
  | "totalTickets"
  | "startedTickets"
  | "completedTickets"
  | "cancelledTickets";

export type AnalyticsDurationMetricKey =
  | "averageWaitingTime"
  | "averageServiceTime"
  | "averageTurnaroundTime";

export type AnalyticsRateMetricKey = "completionRate" | "cancellationRate";

// --------------------------------------------------
// Analytics chart identifiers
// --------------------------------------------------

export type AnalyticsActivitySeries = AnalyticsCountMetricKey;

export type AnalyticsDurationSeries = AnalyticsDurationMetricKey;

// --------------------------------------------------
// Analytics filter options
// --------------------------------------------------

export interface AnalyticsFilterOption<TValue extends string = string> {
  label: string;

  value: TValue;
}

// --------------------------------------------------
// Resource filter options
// --------------------------------------------------

export interface AnalyticsResourceOption {
  id: string;

  name: string;

  isActive: boolean;
}

// --------------------------------------------------
// Frontend analytics filter state
// --------------------------------------------------

export interface AnalyticsFilterState {
  range: AnalyticsDateRange;

  timezone: string;

  startDate: string;

  endDate: string;

  queueId: string | null;

  serviceId: string | null;

  interval: AnalyticsInterval;
}

// --------------------------------------------------
// Performance comparison state
// --------------------------------------------------

export interface AnalyticsPerformanceState {
  sortBy: AnalyticsSortField;

  sortOrder: AnalyticsSortOrder;

  limit: number;
}

// --------------------------------------------------
// Metric display configuration
// --------------------------------------------------

export type AnalyticsMetricFormat = "number" | "duration" | "percentage";

export type AnalyticsMetricPreference = "higher" | "lower" | "neutral";

export interface AnalyticsMetricDefinition {
  key: AnalyticsMetricKey;

  label: string;

  description: string;

  format: AnalyticsMetricFormat;

  preference: AnalyticsMetricPreference;
}
