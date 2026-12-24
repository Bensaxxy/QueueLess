import {
  ANALYTICS_CONFIG,
  ANALYTICS_METRIC_DEFINITIONS,
} from "../constants/analytics.constants";

import type {
  AnalyticsMetricComparison,
  AnalyticsMetricDefinition,
  AnalyticsMetricDirection,
  AnalyticsMetricKey,
} from "../types/analytics.types";

import {
  ANALYTICS_EMPTY_VALUE,
  formatAnalyticsDuration,
} from "./analytics-format.utils";

// --------------------------------------------------
// Comparison sentiment
// --------------------------------------------------

export type AnalyticsComparisonSentiment =
  | "positive"
  | "negative"
  | "neutral"
  | "unavailable";

// --------------------------------------------------
// Comparison icon
// --------------------------------------------------

export type AnalyticsComparisonIcon = "trending-up" | "trending-down" | "minus";

// --------------------------------------------------
// Comparison presentation
// --------------------------------------------------

export interface AnalyticsComparisonPresentation {
  label: string;

  description: string;

  direction: AnalyticsMetricDirection;

  sentiment: AnalyticsComparisonSentiment;

  icon: AnalyticsComparisonIcon;

  isAvailable: boolean;
}

// --------------------------------------------------
// Numeric validation
// --------------------------------------------------

const isValidNumber = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

// --------------------------------------------------
// Resolve comparison sentiment
// --------------------------------------------------

export const getAnalyticsComparisonSentiment = (
  direction: AnalyticsMetricDirection,

  definition: AnalyticsMetricDefinition,
): AnalyticsComparisonSentiment => {
  if (direction === "unavailable") {
    return "unavailable";
  }

  if (direction === "unchanged" || definition.preference === "neutral") {
    return "neutral";
  }

  if (definition.preference === "higher") {
    return direction === "increase" ? "positive" : "negative";
  }

  return direction === "decrease" ? "positive" : "negative";
};

// --------------------------------------------------
// Resolve comparison icon
// --------------------------------------------------

export const getAnalyticsComparisonIcon = (
  direction: AnalyticsMetricDirection,
): AnalyticsComparisonIcon => {
  switch (direction) {
    case "increase":
      return "trending-up";

    case "decrease":
      return "trending-down";

    case "unchanged":
    case "unavailable":
      return "minus";
  }
};

// --------------------------------------------------
// Format signed number
// --------------------------------------------------

export const formatAnalyticsSignedNumber = (
  value: number,

  decimalPlaces = 1,

  locale = "en-US",
): string => {
  if (!Number.isFinite(value)) {
    return ANALYTICS_EMPTY_VALUE;
  }

  const absoluteValue = Math.abs(value);

  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: decimalPlaces,
  }).format(absoluteValue);

  if (value > 0) {
    return `+${formatted}`;
  }

  if (value < 0) {
    return `−${formatted}`;
  }

  return formatted;
};

// --------------------------------------------------
// Format relative percentage change
// --------------------------------------------------

export const formatAnalyticsPercentageChange = (
  value: number | null,

  locale = "en-US",
): string => {
  if (!isValidNumber(value)) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return (
    formatAnalyticsSignedNumber(
      value,
      ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,
      locale,
    ) + "%"
  );
};

// --------------------------------------------------
// Format percentage-point difference
// --------------------------------------------------

export const formatAnalyticsPercentagePoints = (
  difference: number | null,

  locale = "en-US",
): string => {
  if (!isValidNumber(difference)) {
    return ANALYTICS_EMPTY_VALUE;
  }

  return (
    formatAnalyticsSignedNumber(
      difference,
      ANALYTICS_CONFIG.PERCENTAGE_DECIMAL_PLACES,
      locale,
    ) + " pp"
  );
};

// --------------------------------------------------
// Format absolute metric difference
// --------------------------------------------------

export const formatAnalyticsAbsoluteDifference = (
  difference: number | null,

  definition: AnalyticsMetricDefinition,

  locale = "en-US",
): string => {
  if (!isValidNumber(difference)) {
    return ANALYTICS_EMPTY_VALUE;
  }

  switch (definition.format) {
    case "number":
      return formatAnalyticsSignedNumber(difference, 0, locale);

    case "percentage":
      return formatAnalyticsPercentagePoints(difference, locale);

    case "duration": {
      const sign = difference > 0 ? "+" : difference < 0 ? "−" : "";

      return sign + formatAnalyticsDuration(Math.abs(difference));
    }
  }
};

// --------------------------------------------------
// Create comparison presentation
// --------------------------------------------------

export const createAnalyticsComparisonPresentation = (
  key: AnalyticsMetricKey,

  comparison: AnalyticsMetricComparison,

  locale = "en-US",
): AnalyticsComparisonPresentation => {
  const definition = ANALYTICS_METRIC_DEFINITIONS[key];

  if (
    comparison.direction === "unavailable" ||
    comparison.current === null ||
    comparison.previous === null ||
    !isValidNumber(comparison.difference)
  ) {
    return {
      label: ANALYTICS_EMPTY_VALUE,

      description: "Insufficient data for comparison",

      direction: "unavailable",

      sentiment: "unavailable",

      icon: "minus",

      isAvailable: false,
    };
  }

  const sentiment = getAnalyticsComparisonSentiment(
    comparison.direction,
    definition,
  );

  const icon = getAnalyticsComparisonIcon(comparison.direction);

  // Percentage metrics are displayed using
  // absolute percentage-point differences.

  if (definition.format === "percentage") {
    return {
      label: formatAnalyticsPercentagePoints(comparison.difference, locale),

      description: "vs previous period",

      direction: comparison.direction,

      sentiment,
      icon,

      isAvailable: true,
    };
  }

  // Handle a previous value of zero without
  // displaying an undefined percentage change.

  if (comparison.previous === 0) {
    if (comparison.current === 0) {
      return {
        label: "No change",

        description: "vs previous period",

        direction: "unchanged",

        sentiment: "neutral",

        icon: "minus",

        isAvailable: true,
      };
    }

    return {
      label: formatAnalyticsAbsoluteDifference(
        comparison.difference,
        definition,
        locale,
      ),

      description: "Previous period was zero",

      direction: comparison.direction,

      sentiment,
      icon,

      isAvailable: true,
    };
  }

  // Use relative percentage change when available.

  if (isValidNumber(comparison.percentageChange)) {
    return {
      label: formatAnalyticsPercentageChange(
        comparison.percentageChange,
        locale,
      ),

      description: "vs previous period",

      direction: comparison.direction,

      sentiment,
      icon,

      isAvailable: true,
    };
  }

  // Fall back to the absolute difference.

  return {
    label: formatAnalyticsAbsoluteDifference(
      comparison.difference,
      definition,
      locale,
    ),

    description: "vs previous period",

    direction: comparison.direction,

    sentiment,
    icon,

    isAvailable: true,
  };
};

// --------------------------------------------------
// Comparison text classes
// --------------------------------------------------

export const ANALYTICS_COMPARISON_TEXT_CLASSES: Record<
  AnalyticsComparisonSentiment,
  string
> = {
  positive: "text-emerald-600 dark:text-emerald-400",

  negative: "text-red-600 dark:text-red-400",

  neutral: "text-slate-600 dark:text-slate-400",

  unavailable: "text-slate-500 dark:text-slate-400",
};

// --------------------------------------------------
// Comparison background classes
// --------------------------------------------------

export const ANALYTICS_COMPARISON_BACKGROUND_CLASSES: Record<
  AnalyticsComparisonSentiment,
  string
> = {
  positive: "bg-emerald-50 dark:bg-emerald-500/10",

  negative: "bg-red-50 dark:bg-red-500/10",

  neutral: "bg-slate-100 dark:bg-slate-500/10",

  unavailable: "bg-slate-100 dark:bg-slate-500/10",
};
