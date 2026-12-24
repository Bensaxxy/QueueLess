import type {
  AnalyticsPerformanceItem,
  AnalyticsSortField,
  AnalyticsSortOrder,
} from "./analytics.types";

export type AnalyticsPerformanceResourceType = "queue" | "service";

export type AnalyticsPerformanceView = "chart" | "table";

export type AnalyticsPerformanceMetricFormat =
  | "number"
  | "duration"
  | "percentage";

export interface AnalyticsPerformanceMetricDefinition {
  label: string;
  description: string;
  format: AnalyticsPerformanceMetricFormat;
  preference: "higher" | "lower" | "neutral";
}

export interface AnalyticsPerformanceControlsState {
  sortBy: AnalyticsSortField;
  sortOrder: AnalyticsSortOrder;
  limit: number;
  view: AnalyticsPerformanceView;
}

export interface AnalyticsPerformanceChartPoint {
  id: string;
  name: string;
  isActive: boolean;
  value: number | null;
  item: AnalyticsPerformanceItem;
}

export interface AnalyticsPerformanceColumn {
  key: AnalyticsSortField;
  label: string;
}
