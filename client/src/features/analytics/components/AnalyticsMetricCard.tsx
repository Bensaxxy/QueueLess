import { useId } from "react";

import {
  Info,
  type LucideIcon,
} from "lucide-react";

import type {
  AnalyticsMetricComparison as MetricComparison,
} from "../types/analytics.types";

import type {
  AnalyticsMetricPreference,
  AnalyticsComparisonDisplay,
} from "../utils/analytics-comparison.utils";

import {
  formatAnalyticsNumber,
} from "../utils/analytics-format.utils";

import AnalyticsMetricComparison from "./AnalyticsMetricComparison";

export type AnalyticsMetricAccent =
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "purple"
  | "slate";

interface AnalyticsMetricCardProps {
  title: string;

  value: string;

  icon: LucideIcon;

  description: string;

  accent?: AnalyticsMetricAccent;

  comparison?: MetricComparison;

  preference?: AnalyticsMetricPreference;

  comparisonDisplay?: AnalyticsComparisonDisplay;

  previousValueLabel?: string;

  sampleCount?: number;

  isUnavailable?: boolean;

  unavailableMessage?: string;
}

const accentClasses: Record<
  AnalyticsMetricAccent,
  string
> = {
  blue:
    "bg-primary-50 text-primary-600  ",

  green:
    "bg-emerald-50 text-emerald-600  ",

  amber:
    "bg-amber-50 text-amber-600  ",

  red:
    "bg-red-50 text-red-600  ",

  purple:
    "bg-purple-50 text-purple-600  ",

  slate:
    "bg-gray-100 text-gray-600  ",
};

export default function AnalyticsMetricCard({
  title,
  value,
  icon: Icon,
  description,
  accent = "blue",
  comparison,
  preference = "neutral",
  comparisonDisplay = "relative",
  previousValueLabel,
  sampleCount,
  isUnavailable = false,
  unavailableMessage = "No matching records in this reporting period.",
}: AnalyticsMetricCardProps) {
  const id = useId();

  return (
    <article
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm  "
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <h3
            id={`${id}-title`}
            className="text-sm font-medium leading-relaxed text-gray-600 "
          >
            {title}
          </h3>

          <span
            tabIndex={0}
            aria-label={description}
            className="group relative inline-flex shrink-0 cursor-help rounded-sm text-gray-400 outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            <Info
              size={14}
              aria-hidden="true"
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-56 -trangray-x-1/2 rounded-lg bg-gray-900 p-3 text-xs font-normal leading-relaxed text-white shadow-lg group-hover:block group-focus:block "
            >
              {description}
            </span>
          </span>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentClasses[accent]}`}
        >
          <Icon
            size={19}
            aria-hidden="true"
          />
        </div>
      </div>

      <p
        className={`mt-4 break-words text-3xl font-bold tracking-tight tabular-nums ${
          isUnavailable
            ? "text-gray-400 "
            : "text-gray-900 "
        }`}
      >
        {value}
      </p>

      <p
        id={`${id}-description`}
        className="sr-only"
      >
        {description}
      </p>

      {isUnavailable && (
        <p className="mt-2 text-xs text-gray-500 ">
          {unavailableMessage}
        </p>
      )}

      <div className="mt-auto space-y-3 pt-4">
        {comparison && (
          <AnalyticsMetricComparison
            comparison={comparison}
            preference={preference}
            display={comparisonDisplay}
            previousValueLabel={
              previousValueLabel
            }
          />
        )}

        {sampleCount !== undefined && (
          <div className="border-t border-gray-100 pt-3 ">
            <p className="text-xs text-gray-500 ">
              Based on{" "}
              <span className="font-medium tabular-nums text-gray-700 ">
                {formatAnalyticsNumber(
                  sampleCount,
                )}
              </span>{" "}
              {sampleCount === 1
                ? "sample"
                : "samples"}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
