import type { AnalyticsMetricComparison } from "../types/analytics.types";

export type AnalyticsMetricPreference =
  | "higher-is-better"
  | "lower-is-better"
  | "neutral";

export type AnalyticsComparisonTone = "positive" | "negative" | "neutral";

export type AnalyticsComparisonDisplay = "relative" | "percentage-points";

export interface AnalyticsComparisonPresentation {
  label: string;
  tone: AnalyticsComparisonTone;
  description: string;
}

const formatSignedNumber = (value: number): string => {
  const formatted = new Intl.NumberFormat("en", {
    maximumFractionDigits: 2,
  }).format(Math.abs(value));

  if (value > 0) {
    return `+${formatted}`;
  }

  if (value < 0) {
    return `−${formatted}`;
  }

  return formatted;
};

export const resolveAnalyticsComparisonTone = (
  comparison: AnalyticsMetricComparison,
  preference: AnalyticsMetricPreference,
): AnalyticsComparisonTone => {
  if (
    preference === "neutral" ||
    comparison.direction === "unchanged" ||
    comparison.direction === "unavailable"
  ) {
    return "neutral";
  }

  if (preference === "higher-is-better") {
    return comparison.direction === "increase" ? "positive" : "negative";
  }

  return comparison.direction === "decrease" ? "positive" : "negative";
};

export const getAnalyticsComparisonPresentation = (
  comparison: AnalyticsMetricComparison,
  preference: AnalyticsMetricPreference,
  display: AnalyticsComparisonDisplay = "relative",
): AnalyticsComparisonPresentation => {
  const tone = resolveAnalyticsComparisonTone(comparison, preference);

  if (
    comparison.direction === "unavailable" ||
    comparison.current === null ||
    comparison.previous === null
  ) {
    return {
      label: "No comparison",
      tone: "neutral",
      description:
        "Comparable data is unavailable for the previous reporting period.",
    };
  }

  if (comparison.direction === "unchanged") {
    return {
      label: "No change",
      tone: "neutral",
      description:
        "This metric is unchanged compared with the previous reporting period.",
    };
  }

  if (display === "percentage-points") {
    if (
      comparison.difference === null ||
      !Number.isFinite(comparison.difference)
    ) {
      return {
        label: "No comparison",
        tone: "neutral",
        description: "A percentage-point comparison is unavailable.",
      };
    }

    return {
      label: `${formatSignedNumber(comparison.difference)} pp`,
      tone,
      description:
        "Percentage-point change compared with the previous reporting period.",
    };
  }

  if (
    comparison.percentageChange === null ||
    !Number.isFinite(comparison.percentageChange)
  ) {
    return {
      label: comparison.direction === "increase" ? "Increased" : "Decreased",
      tone,
      description:
        "A relative percentage change cannot be calculated from the previous value.",
    };
  }

  return {
    label: `${formatSignedNumber(comparison.percentageChange)}%`,
    tone,
    description:
      "Relative percentage change compared with the previous reporting period.",
  };
};
