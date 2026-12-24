import { useMemo } from "react";

import { Clock3, TrendingUp, UsersRound } from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import type { AnalyticsPeakHoursResponse } from "../../types/analytics.types";

import {
  ANALYTICS_DISTRIBUTION_CONFIG,
  ANALYTICS_PEAK_HOURS_CHART_COLORS,
} from "../../constants/analytics-distribution.constants";

import {
  createPeakHoursChartData,
  formatAnalyticsHourRange,
  formatDistributionCount,
  formatDistributionPercentage,
  formatDistributionCompactCount,
  hasPeakHoursData,
} from "../../utils/analytics-distribution.utils";

import AnalyticsChartCard from "./AnalyticsChartCard";
import AnalyticsChartEmptyState from "./AnalyticsChartEmptyState";

interface AnalyticsPeakHoursChartProps {
  data: AnalyticsPeakHoursResponse;

  isFetching?: boolean;

  isStale?: boolean;
}

export default function AnalyticsPeakHoursChart({
  data,
  isFetching = false,
  isStale = false,
}: AnalyticsPeakHoursChartProps) {
  const chartData = useMemo(() => createPeakHoursChartData(data), [data]);

  const pointMap = useMemo(
    () => new Map(chartData.map((point) => [point.label, point])),
    [chartData],
  );

  const hasData = hasPeakHoursData(chartData);

  const peakHour = data.peakHour;

  return (
    <AnalyticsChartCard
      title="Peak arrival hours"
      description="Identify the busiest hours of the day based on customer ticket arrivals."
      isFetching={isFetching}
      isStale={isStale}
      footer={
        <>
          Arrivals are grouped by local hour across the selected reporting
          period using the{" "}
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {data.metadata.timezone}
          </span>{" "}
          timezone. These values represent arrivals, not concurrent queue
          occupancy.
        </>
      }
    >
      {!hasData ? (
        <AnalyticsChartEmptyState
          title="No arrival activity"
          description="Customer arrivals are required to identify the busiest hours of your business."
          icon={Clock3}
          height={ANALYTICS_DISTRIBUTION_CONFIG.PEAK_HOURS_HEIGHT}
        />
      ) : (
        <>
          {/* Peak hour summary */}

          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Clock3 size={15} aria-hidden="true" />

                <span className="text-xs font-medium">Busiest hour</span>
              </div>

              <p className="mt-3 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {peakHour ? formatAnalyticsHourRange(peakHour.hour) : "—"}
              </p>
            </div>

            <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <UsersRound size={15} aria-hidden="true" />

                <span className="text-xs font-medium">Peak arrivals</span>
              </div>

              <p className="mt-3 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {peakHour
                  ? formatDistributionCount(peakHour.totalTickets)
                  : "—"}
              </p>
            </div>

            <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <TrendingUp size={15} aria-hidden="true" />

                <span className="text-xs font-medium">Share of arrivals</span>
              </div>

              <p className="mt-3 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatDistributionPercentage(peakHour?.percentage ?? null)}
              </p>
            </div>
          </div>

          {/* Chart legend */}

          <div className="mb-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor: ANALYTICS_PEAK_HOURS_CHART_COLORS.DEFAULT,
                }}
              />

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Ticket arrivals
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor: ANALYTICS_PEAK_HOURS_CHART_COLORS.PEAK,
                }}
              />

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Peak hour
              </span>
            </div>
          </div>

          {/* Hourly arrival chart */}

          <div
            className="w-full min-w-0 text-slate-500 dark:text-slate-400"
            style={{
              height: ANALYTICS_DISTRIBUTION_CONFIG.PEAK_HOURS_HEIGHT,
            }}
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={chartData}
                accessibilityLayer
                barCategoryGap="20%"
                margin={{
                  top: 10,
                  right: 8,
                  bottom: 8,
                  left: 0,
                }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="currentColor"
                  strokeOpacity={0.12}
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="label"
                  interval={3}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={12}
                  tick={{
                    fill: "currentColor",
                    fontSize: 10,
                  }}
                />

                <YAxis
                  width={42}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "currentColor",
                    fontSize: 11,
                  }}
                  tickFormatter={formatDistributionCompactCount}
                />

                <Tooltip
                  cursor={{
                    fill: "currentColor",
                    opacity: 0.06,
                  }}
                  content={({ active, label }) => {
                    const point = pointMap.get(String(label));

                    if (!active || !point) {
                      return null;
                    }

                    return (
                      <div className="min-w-44 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {point.timeRange}
                        </p>

                        {point.isPeak && (
                          <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                            Peak arrival hour
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-4">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Arrivals
                          </span>

                          <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatDistributionCount(point.totalTickets)}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-4">
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Share of total
                          </span>

                          <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatDistributionPercentage(point.percentage)}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />

                <Bar
                  dataKey="totalTickets"
                  name="Ticket arrivals"
                  maxBarSize={ANALYTICS_DISTRIBUTION_CONFIG.BAR_MAX_SIZE}
                  radius={[
                    ANALYTICS_DISTRIBUTION_CONFIG.BAR_RADIUS,
                    ANALYTICS_DISTRIBUTION_CONFIG.BAR_RADIUS,
                    0,
                    0,
                  ]}
                  isAnimationActive={false}
                >
                  {chartData.map((point) => (
                    <Cell key={point.hour} fill={point.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Total arrivals */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800/40">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Total arrivals
            </span>

            <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              {formatDistributionCount(data.totalTickets)}
            </span>
          </div>
        </>
      )}
    </AnalyticsChartCard>
  );
}
