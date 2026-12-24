import { ANALYTICS_CONFIG } from "./analytics.constants";

import { calculatePercentage, isValidAnalyticsCount } from "./analytics.utils";

import type {
  AnalyticsHourAggregation,
  AnalyticsPeakHourItem,
} from "./analytics.types";

// --------------------------------------------------
// Normalized peak hours result
// --------------------------------------------------

export interface NormalizedAnalyticsPeakHours {
  totalTickets: number;

  peakHour: AnalyticsPeakHourItem | null;

  hours: AnalyticsPeakHourItem[];
}

// --------------------------------------------------
// Validate an hour of the day
// --------------------------------------------------

export const isValidAnalyticsHour = (value: unknown): value is number => {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= ANALYTICS_CONFIG.MIN_HOUR &&
    value <= ANALYTICS_CONFIG.MAX_HOUR
  );
};

// --------------------------------------------------
// Format an hour as a 24-hour time label
// --------------------------------------------------

export const formatAnalyticsHour = (hour: number): string => {
  if (!isValidAnalyticsHour(hour)) {
    throw new Error("Invalid analytics hour.");
  }

  return `${String(hour).padStart(2, "0")}:00`;
};

// --------------------------------------------------
// Create a peak hours lookup map
// --------------------------------------------------

export const createPeakHoursCountMap = (
  results: readonly AnalyticsHourAggregation[],
): Map<number, number> => {
  const hours = new Map<number, number>();

  for (const result of results) {
    if (
      !isValidAnalyticsHour(result._id) ||
      !isValidAnalyticsCount(result.count)
    ) {
      throw new Error("Invalid peak hours aggregation result.");
    }

    const existingCount = hours.get(result._id) ?? 0;

    const count = existingCount + result.count;

    if (!isValidAnalyticsCount(count)) {
      throw new Error("Peak hours count exceeds the supported numeric range.");
    }

    hours.set(
      result._id,

      count,
    );
  }

  return hours;
};

// --------------------------------------------------
// Calculate total customer arrivals
// --------------------------------------------------

const calculateTotalHourlyArrivals = (hours: Map<number, number>): number => {
  let total = 0;

  for (const count of hours.values()) {
    total += count;

    if (!isValidAnalyticsCount(total)) {
      throw new Error(
        "Total hourly arrivals exceed the supported numeric range.",
      );
    }
  }

  return total;
};

// --------------------------------------------------
// Generate all 24 reporting hours
// --------------------------------------------------

const createHourlyDistribution = (
  counts: Map<number, number>,

  totalTickets: number,
): AnalyticsPeakHourItem[] => {
  return Array.from(
    {
      length: ANALYTICS_CONFIG.HOURS_PER_DAY,
    },

    (_, hour): AnalyticsPeakHourItem => {
      const count = counts.get(hour) ?? 0;

      return {
        hour,

        label: formatAnalyticsHour(hour),

        totalTickets: count,

        percentage: calculatePercentage(
          count,

          totalTickets,
        ),
      };
    },
  );
};

// --------------------------------------------------
// Identify the busiest arrival hour
// --------------------------------------------------

export const findAnalyticsPeakHour = (
  hours: readonly AnalyticsPeakHourItem[],
): AnalyticsPeakHourItem | null => {
  let peakHour: AnalyticsPeakHourItem | null = null;

  for (const hour of hours) {
    if (hour.totalTickets === 0) {
      continue;
    }

    if (
      !peakHour ||
      hour.totalTickets > peakHour.totalTickets ||
      (hour.totalTickets === peakHour.totalTickets && hour.hour < peakHour.hour)
    ) {
      peakHour = hour;
    }
  }

  return peakHour;
};

// --------------------------------------------------
// Normalize peak customer arrival hours
// --------------------------------------------------

export const normalizeAnalyticsPeakHours = (
  results: readonly AnalyticsHourAggregation[],
): NormalizedAnalyticsPeakHours => {
  const counts = createPeakHoursCountMap(results);

  const totalTickets = calculateTotalHourlyArrivals(counts);

  const hours = createHourlyDistribution(
    counts,

    totalTickets,
  );

  const peakHour = findAnalyticsPeakHour(hours);

  return {
    totalTickets,

    peakHour,

    hours,
  };
};
