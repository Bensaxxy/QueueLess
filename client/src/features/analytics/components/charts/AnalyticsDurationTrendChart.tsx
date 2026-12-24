import {
  useMemo,
} from "react";

import {
  Timer,
} from "lucide-react";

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
  AnalyticsDurationSeriesKey,
} from "../../types/analytics-chart.types";

import {
  ANALYTICS_DURATION_SERIES,
  ANALYTICS_CHART_CONFIG,
} from "../../constants/analytics-chart.constants";

import {
  createDurationChartData,
  hasAnalyticsDurationData,
  getAnalyticsDurationSampleCount,
  formatAnalyticsChartAxisDuration,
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

interface AnalyticsDurationTrendChartProps {
  points: readonly AnalyticsTrendPoint[];

  interval: ResolvedAnalyticsInterval;

  isFetching?: boolean;

  isStale?: boolean;
}

const SERIES_KEYS =
  ANALYTICS_DURATION_SERIES.map(
    (series) => series.key,
  );

const LINE_PATTERNS: Record<
  AnalyticsDurationSeriesKey,
  string | undefined
> = {
  averageWaitingTime: undefined,
  averageServiceTime: "6 3",
  averageTurnaroundTime: "2 3",
};

export default function AnalyticsDurationTrendChart({
  points,
  interval,
  isFetching = false,
  isStale = false,
}: AnalyticsDurationTrendChartProps) {
  const data = useMemo(
    () => createDurationChartData(points),
    [points],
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
    hasAnalyticsDurationData(data);

  const visibleDefinitions =
    ANALYTICS_DURATION_SERIES.filter(
      (item) =>
        series.isSeriesVisible(item.key),
    );

  const hasVisibleData = data.some(
    (point) =>
      visibleDefinitions.some(
        (item) => point[item.key] !== null,
      ),
  );

  const tickInterval =
    getAnalyticsChartTickInterval(
      data.length,
      ANALYTICS_CHART_CONFIG.MAX_AXIS_TICKS,
    );

  return (
    <AnalyticsChartCard
      title="Duration trends"
      description="Understand how customer waiting, service and turnaround times change throughout the reporting period."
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
        "Each point represents an average calculated from valid duration samples. Gaps indicate that no samples were available for that metric and reporting interval."
      }
    >
      {!hasData ? (
        <AnalyticsChartEmptyState
          title="No duration samples"
          description="Service starts and completions with valid timestamps are required to calculate duration trends."
          icon={Timer}
          height={
            ANALYTICS_CHART_CONFIG.DURATION_HEIGHT
          }
        />
      ) : (
        <>
          <div className="mb-5">
            <AnalyticsChartLegend
              series={
                ANALYTICS_DURATION_SERIES
              }
              visibleSeries={
                series.visibleSeries
              }
              onToggle={series.toggleSeries}
              onReset={series.resetSeries}
            />
          </div>

          {!hasVisibleData ? (
            <AnalyticsChartEmptyState
              title="No samples for visible metrics"
              description="Enable another duration metric to view available data."
              icon={Timer}
              height={
                ANALYTICS_CHART_CONFIG.DURATION_HEIGHT
              }
            />
          ) : (
            <div
              className="w-full min-w-0 text-slate-500 dark:text-slate-400"
              style={{
                height:
                  ANALYTICS_CHART_CONFIG.DURATION_HEIGHT,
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
                    width={52}
                    domain={[0, "auto"]}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "currentColor",
                      fontSize:
                        ANALYTICS_CHART_CONFIG.AXIS_FONT_SIZE,
                    }}
                    tickFormatter={
                      formatAnalyticsChartAxisDuration
                    }
                  />

                  <Tooltip
                    filterNull={false}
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
                          valueType="duration"
                          entries={visibleDefinitions.map(
                            (item) => ({
                              key: item.key,
                              label: item.label,
                              color: item.color,

                              value:
                                point[item.key],

                              sampleCount:
                                getAnalyticsDurationSampleCount(
                                  point,
                                  item.key,
                                ),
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
                        dot={{ r: 2.5 }}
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
          )}
        </>
      )}
    </AnalyticsChartCard>
  );
}