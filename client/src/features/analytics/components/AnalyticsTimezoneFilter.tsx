import { useId, useMemo } from "react";

import { Globe } from "lucide-react";

import {
  getBrowserAnalyticsTimezone,
  isValidAnalyticsTimezone,
} from "../utils/analytics-date.utils";

interface AnalyticsTimezoneFilterProps {
  value: string;

  businessTimezone?: string | null;

  error?: string;

  onChange: (timezone: string) => void;
}

const FALLBACK_TIMEZONES = [
  "UTC",
  "Africa/Lagos",
  "Africa/Accra",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Africa/Nairobi",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "America/Toronto",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

const getSupportedTimezones = (): string[] => {
  const internationalization = Intl as typeof Intl & {
    supportedValuesOf?: (key: "timeZone") => string[];
  };

  try {
    return (
      internationalization.supportedValuesOf?.("timeZone") ?? FALLBACK_TIMEZONES
    );
  } catch {
    return FALLBACK_TIMEZONES;
  }
};

export default function AnalyticsTimezoneFilter({
  value,
  businessTimezone,
  error,
  onChange,
}: AnalyticsTimezoneFilterProps) {
  const id = useId();

  const browserTimezone = useMemo(() => getBrowserAnalyticsTimezone(), []);

  const timezoneOptions = useMemo(() => {
    const timezones = new Set([
      "UTC",
      browserTimezone,
      ...getSupportedTimezones(),
    ]);

    if (businessTimezone && isValidAnalyticsTimezone(businessTimezone)) {
      timezones.add(businessTimezone);
    }

    if (isValidAnalyticsTimezone(value)) {
      timezones.add(value);
    }

    return Array.from(timezones)
      .filter(isValidAnalyticsTimezone)
      .sort((first, second) => first.localeCompare(second));
  }, [browserTimezone, businessTimezone, value]);

  const getTimezoneLabel = (timezone: string): string => {
    const label = timezone.replace(/_/g, " ");

    if (timezone === businessTimezone) {
      return `${label} (Business timezone)`;
    }

    if (timezone === browserTimezone) {
      return `${label} (Your timezone)`;
    }

    return label;
  };

  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        <Globe size={15} aria-hidden="true" />
        Timezone
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-description`}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/10 dark:bg-slate-900 dark:text-slate-100 ${
          error
            ? "border-red-500"
            : "border-slate-200 focus:border-blue-500 dark:border-slate-700"
        }`}
      >
        {!timezoneOptions.includes(value) && (
          <option value={value}>Invalid timezone</option>
        )}

        {timezoneOptions.map((timezone) => (
          <option key={timezone} value={timezone}>
            {getTimezoneLabel(timezone)}
          </option>
        ))}
      </select>

      <p
        id={`${id}-description`}
        className={`text-xs ${
          error ? "text-red-600" : "text-slate-500 dark:text-slate-400"
        }`}
      >
        {error ?? "Dates and activity hours use this timezone."}
      </p>
    </div>
  );
}
