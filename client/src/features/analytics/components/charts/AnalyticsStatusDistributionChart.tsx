import { useMemo } from "react";

import { ChartPie } from "lucide-react";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

import type { AnalyticsStatusDistributionResponse } from "../../types/analytics.types";

import { ANALYTICS_DISTRIBUTION_CONFIG } from "../../constants/analytics-distribution.constants";

import {
  createStatusDistributionChartData,
  formatDistributionPercentage,
  formatDistributionCount,
  formatDistributionCompactCount,
  hasStatusDistributionData,
} from "../../utils/analytics-distribution.utils";

import AnalyticsChartCard from "./AnalyticsChartCard";
import AnalyticsChartEmptyState from "./AnalyticsChartEmptyState";

interface AnalyticsStatusDistributionChartProps {
  data: AnalyticsStatusDistributionResponse;

  isFetching?: boolean;

  isStale?: boolean;
}

export default function AnalyticsStatusDistributionChart({
  data,
  isFetching = false,
  isStale = false,
}: AnalyticsStatusDistributionChartProps) {
  const chartData = useMemo(
    () => createStatusDistributionChartData(data.distribution),
    [data.distribution],
  );

  const visibleChartData = useMemo(
    () => chartData.filter((item) => item.count > 0),
    [chartData],
  );

  const hasData = hasStatusDistributionData(chartData);

  return (
    <AnalyticsChartCard
      title="Ticket status distribution"
      description="Understand the current status of tickets that arrived during the selected reporting period."
      isFetching={isFetching}
      isStale={isStale}
      footer={
        "This distribution reflects the current status of tickets that originally arrived during the selected period. It is not a historical status snapshot."
      }
    >
      {!hasData ? (
        <AnalyticsChartEmptyState
          title="No ticket distribution"
          description="No tickets arrived during the selected reporting period."
          icon={ChartPie}
          height={ANALYTICS_DISTRIBUTION_CONFIG.DONUT_HEIGHT}
        />
      ) : (
        <div className="grid min-w-0 items-center gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {/* Doughnut chart */}

          <div
            className="relative min-w-0"
            style={{
              height: ANALYTICS_DISTRIBUTION_CONFIG.DONUT_HEIGHT,
            }}
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart accessibilityLayer>
                <Pie
                  data={visibleChartData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={ANALYTICS_DISTRIBUTION_CONFIG.DONUT_INNER_RADIUS}
                  outerRadius={ANALYTICS_DISTRIBUTION_CONFIG.DONUT_OUTER_RADIUS}
                  paddingAngle={
                    visibleChartData.length > 1
                      ? ANALYTICS_DISTRIBUTION_CONFIG.DONUT_PADDING_ANGLE
                      : 0
                  }
                  stroke="none"
                  isAnimationActive={false}
                >
                  {visibleChartData.map((item) => (
                    <Cell key={item.status} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) {
                      return null;
                    }

                    const point = visibleChartData.find(
                      (item) => item.label === payload[0]?.name,
                    );

                    if (!point) {
                      return null;
                    }

                    return (
                      <div className="min-w-40 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: point.color,
                            }}
                          />

                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {point.label}
                          </span>
                        </div>

                        <p className="mt-3 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatDistributionCount(point.count)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {formatDistributionPercentage(point.percentage)} of
                          total tickets
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Centre label */}

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p
                title={formatDistributionCount(data.totalTickets)}
                className="text-3xl font-bold tabular-nums text-slate-900 dark:text-white"
              >
                {formatDistributionCompactCount(data.totalTickets)}
              </p>

              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                Total tickets
              </p>
            </div>
          </div>

          {/* Status breakdown */}

          <div className="min-w-0 space-y-3">
            {chartData.map((item) => (
              <div
                key={item.status}
                className="flex items-center gap-3 rounded-lg px-2 py-2"
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {item.label}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {formatDistributionCount(item.count)}{" "}
                    {item.count === 1 ? "ticket" : "tickets"}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatDistributionPercentage(item.percentage)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </AnalyticsChartCard>
  );
}
