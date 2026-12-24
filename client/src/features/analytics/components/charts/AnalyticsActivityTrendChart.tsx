import {
  useMemo,
} from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import type {
  AnalyticsTrendPoint,
  ResolvedAnalyticsInterval,
} from "../../types/analytics.types";

import type {
  AnalyticsActivitySeriesKey,
} from "../../types/analytics-chart.types";

import {
  ANALYTICS_ACTIVITY_SERIES,
  ANALYTICS_CHART_CONFIG,
} from "../../constants/analytics-chart.constants";

import {
  createActivityChartData,
  hasAnalyticsActivityData,
  calculateActivityChartTotals,
  formatAnalyticsChartAxisNumber,
  getAnalyticsChartTickInterval,
  getAnalyticsResolvedIntervalLabel,
} from "../../utils/analytics-chart.utils";

import {
  useAnalyticsChartSeries,
} from "../../hooks/useAnalyticsChartSeries";

import AnalyticsChartCard from "./AnalyticsChartCard";
import AnalyticsChartLegend from "./AnalyticsChartLegend";
import AnalyticsChartTooltip from "./AnalyticsChartTooltip";
import AnalyticsChartEmptyState from "./AnalyticsChartEmptyState";

interface AnalyticsActivityTrendChartProps {
  points: readonly AnalyticsTrendPoint[];

  interval: ResolvedAnalyticsInterval;

  isFetching?: boolean;

  isStale?: boolean;
}

const SERIES_KEYS =
  ANALYTICS_ACTIVITY_SERIES.map(
    (series) => series.key,
  );

const LINE_PATTERNS: Record<
  AnalyticsActivitySeriesKey,
  string | undefined
> = {
  totalTickets: undefined,
  startedTickets: "6 3",
  completedTickets: undefined,
  cancelledTickets: "2 4",
};

export default function AnalyticsActivityTrendChart({
  points,
  interval,
  isFetching = false,
  isStale = false,
}: AnalyticsActivityTrendChartProps) {
  const data = useMemo(
    () => createActivityChartData(points),
    [points],
  );

  const totals = useMemo(
    () => calculateActivityChartTotals(data),
    [data],
  );

  const pointMap = useMemo(
    () =>
      new Map(
        data.map((point) => [
          point.key,
          point,
        ]),
      ),
    [data],
  );

  const series = useAnalyticsChartSeries(
    SERIES_KEYS,
  );

  const hasData =
    hasAnalyticsActivityData(data);

  const tickInterval =
    getAnalyticsChartTickInterval(
      data.length,
      ANALYTICS_CHART_CONFIG.MAX_AXIS_TICKS,
    );

  const visibleDefinitions =
    ANALYTICS_ACTIVITY_SERIES.filter(
      (item) =>
        series.isSeriesVisible(item.key),
    );

  return (
    <AnalyticsChartCard
      title="Ticket activity trends"
      description="Monitor ticket arrivals, service starts, completions and cancellations over time."
      isFetching={isFetching}
      isStale={isStale}
      actions={
        <span className="inline-flex rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          {getAnalyticsResolvedIntervalLabel(
            interval,
          )}
        </span>
      }
      footer={
        "Each metric is counted using its corresponding event date. Tickets completed during this period may have arrived earlier."
      }
    >
      {/* Period totals */}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {ANALYTICS_ACTIVITY_SERIES.map(
          (item) => (
            <div
              key={item.key}
              className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/40"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      item.color,
                  }}
                />

                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
              </div>

              <p className="mt-2 break-words text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {totals[
                  item.key
                ].toLocaleString()}
              </p>
            </div>
          ),
        )}
      </div>

      {!hasData ? (
        <AnalyticsChartEmptyState
          title="No ticket activity"
          description="No ticket arrivals, service starts, completions or cancellations were recorded during the selected reporting period."
          height={
            ANALYTICS_CHART_CONFIG.ACTIVITY_HEIGHT
          }
        />
      ) : (
        <>
          <div className="mb-5">
            <AnalyticsChartLegend
              series={
                ANALYTICS_ACTIVITY_SERIES
              }
              visibleSeries={
                series.visibleSeries
              }
              onToggle={series.toggleSeries}
              onReset={series.resetSeries}
            />
          </div>

          <div
            className="w-full min-w-0 text-slate-500 dark:text-slate-400"
            style={{
              height:
                ANALYTICS_CHART_CONFIG.ACTIVITY_HEIGHT,
            }}
          >
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
            >
              <LineChart
                data={data}
                accessibilityLayer
                margin={{
                  top: 10,
                  right: 12,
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
                  dataKey="key"
                  interval={tickInterval}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={12}
                  tick={{
                    fill: "currentColor",
                    fontSize:
                      ANALYTICS_CHART_CONFIG.AXIS_FONT_SIZE,
                  }}
                  tickFormatter={(key) =>
                    pointMap.get(String(key))
                      ?.label ?? String(key)
                  }
                />

                <YAxis
                  width={44}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "currentColor",
                    fontSize:
                      ANALYTICS_CHART_CONFIG.AXIS_FONT_SIZE,
                  }}
                  tickFormatter={
                    formatAnalyticsChartAxisNumber
                  }
                />

                <Tooltip
                  cursor={{
                    stroke: "currentColor",
                    strokeOpacity: 0.3,
                    strokeDasharray: "4 4",
                  }}
                  content={({
                    active,
                    label,
                  }) => {
                    const point =
                      pointMap.get(
                        String(label),
                      );

                    if (!point) {
                      return null;
                    }

                    return (
                      <AnalyticsChartTooltip
                        active={active}
                        label={point.label}
                        valueType="number"
                        entries={visibleDefinitions.map(
                          (item) => ({
                            key: item.key,
                            label: item.label,
                            color: item.color,
                            value:
                              point[item.key],
                          }),
                        )}
                      />
                    );
                  }}
                />

                {visibleDefinitions.map(
                  (item) => (
                    <Line
                      key={item.key}
                      type="linear"
                      dataKey={item.key}
                      name={item.label}
                      stroke={item.color}
                      strokeWidth={
                        ANALYTICS_CHART_CONFIG.STROKE_WIDTH
                      }
                      strokeDasharray={
                        LINE_PATTERNS[
                          item.key
                        ]
                      }
                      dot={
                        data.length === 1
                          ? { r: 4 }
                          : false
                      }
                      activeDot={{
                        r: ANALYTICS_CHART_CONFIG.ACTIVE_DOT_RADIUS,
                      }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  ),
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </AnalyticsChartCard>
  );
}