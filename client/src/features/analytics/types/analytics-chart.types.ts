export type AnalyticsActivitySeriesKey =
  | "totalTickets"
  | "startedTickets"
  | "completedTickets"
  | "cancelledTickets";

export type AnalyticsDurationSeriesKey =
  | "averageWaitingTime"
  | "averageServiceTime"
  | "averageTurnaroundTime";

export type AnalyticsChartSeriesKey =
  | AnalyticsActivitySeriesKey
  | AnalyticsDurationSeriesKey;

export type AnalyticsChartValueType =
  | "number"
  | "duration"
  | "percentage";

export interface AnalyticsChartSeries<
  T extends string = AnalyticsChartSeriesKey,
> {
  key: T;
  label: string;
  color: string;
  description: string;
}

export interface AnalyticsActivityChartPoint {
  key: string;
  label: string;
  startDate: string;
  endDateExclusive: string;

  totalTickets: number;
  startedTickets: number;
  completedTickets: number;
  cancelledTickets: number;
}

export interface AnalyticsDurationChartPoint {
  key: string;
  label: string;
  startDate: string;
  endDateExclusive: string;

  averageWaitingTime: number | null;
  averageServiceTime: number | null;
  averageTurnaroundTime: number | null;

  waitingSampleCount: number;
  serviceSampleCount: number;
  turnaroundSampleCount: number;
}

export interface AnalyticsTooltipEntry {
  key: string;
  label: string;
  color: string;
  value: number | null;
  sampleCount?: number;
}