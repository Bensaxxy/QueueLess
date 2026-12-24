import { useId } from "react";

import { Layers, ListOrdered } from "lucide-react";

import type { AnalyticsResourceFilterOption } from "../hooks/useAnalyticsResourceOptions";

interface AnalyticsResourceFilterProps {
  type: "queue" | "service";

  value: string | null;

  options: readonly AnalyticsResourceFilterOption[];

  isLoading?: boolean;
  isComplete?: boolean;
  error?: string;

  onChange: (value: string | null) => void;
}

export default function AnalyticsResourceFilter({
  type,
  value,
  options,
  isLoading = false,
  isComplete = false,
  error,
  onChange,
}: AnalyticsResourceFilterProps) {
  const id = useId();

  const isQueue = type === "queue";

  const label = isQueue ? "Queue" : "Service";

  const pluralLabel = isQueue ? "queues" : "services";

  const Icon = isQueue ? ListOrdered : Layers;

  const activeOptions = options.filter((option) => option.isActive);

  const inactiveOptions = options.filter((option) => !option.isActive);

  const selectedOptionExists =
    value === null || options.some((option) => option.value === value);

  const missingSelection = !selectedOptionExists && value !== null;

  return (
    <div className="min-w-0 space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
      >
        <Icon size={15} aria-hidden="true" />

        {label}
      </label>

      <select
        id={id}
        value={value ?? ""}
        disabled={isLoading && options.length === 0}
        onChange={(event) => onChange(event.target.value || null)}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-description`}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900 dark:text-slate-100 ${
          error
            ? "border-red-500"
            : "border-slate-200 focus:border-blue-500 dark:border-slate-700"
        }`}
      >
        <option value="">
          {isLoading && options.length === 0
            ? `Loading ${pluralLabel}...`
            : `All ${pluralLabel}`}
        </option>

        {missingSelection && (
          <option value={value}>
            {isComplete ? `Unavailable ${type}` : `Selected ${type}`}
          </option>
        )}

        {activeOptions.length > 0 && (
          <optgroup label={`Active ${pluralLabel}`}>
            {activeOptions.map((option) => (
              <option key={option.id} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        )}

        {inactiveOptions.length > 0 && (
          <optgroup label={isQueue ? "Archived queues" : "Inactive services"}>
            {inactiveOptions.map((option) => (
              <option key={option.id} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      <div id={`${id}-description`}>
        {error ? (
          <p className="text-xs text-red-600">{error}</p>
        ) : isComplete && options.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No {pluralLabel} available.
          </p>
        ) : missingSelection && isComplete ? (
          <p className="text-xs text-amber-600">
            Select another {type} or clear this filter.
          </p>
        ) : null}
      </div>
    </div>
  );
}
