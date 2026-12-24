import type { AnalyticsStatusDistributionItem } from "./analytics.types";

export type AnalyticsDistributionStatus =
  AnalyticsStatusDistributionItem["status"];

export interface AnalyticsStatusChartPoint {
  status: AnalyticsDistributionStatus;
  label: string;
  count: number;
  percentage: number | null;
  color: string;
}

export interface AnalyticsPeakHourChartPoint {
  hour: number;
  label: string;
  timeRange: string;
  totalTickets: number;
  percentage: number | null;
  isPeak: boolean;
  color: string;
}

export interface AnalyticsStatusDefinition {
  label: string;
  color: string;
  description: string;
}
