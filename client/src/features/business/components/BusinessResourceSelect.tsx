import { useId } from "react";

import { BUSINESS_RESOURCE_LABELS } from "../constants/business-resources.constants";

import {
  groupBusinessResourceOptions,
  findBusinessResource,
} from "../utils/business-resources.utils";

import type {
  BusinessResourceType,
  BusinessResourceOption,
} from "../types/business-resources.types";

interface BusinessResourceSelectProps {
  type: BusinessResourceType;

  value?: string | null;

  options: readonly BusinessResourceOption[];

  isLoading?: boolean;

  isComplete?: boolean;

  disabled?: boolean;

  error?: string;

  className?: string;

  showLabel?: boolean;

  onChange: (value: string | null) => void;
}

export default function BusinessResourceSelect({
  type,

  value,

  options,

  isLoading = false,

  isComplete = false,

  disabled = false,

  error,

  className = "",

  showLabel = true,

  onChange,
}: BusinessResourceSelectProps) {
  const inputId = useId();

  const descriptionId = `${inputId}-description`;

  const labels = BUSINESS_RESOURCE_LABELS[type];

  const groups = groupBusinessResourceOptions(options);

  const selectedResource = findBusinessResource(options, value);

  const isMissing = Boolean(value) && !selectedResource;

  const validationError =
    error ||
    (isMissing && isComplete
      ? `The selected ${type} is no longer available.`
      : undefined);

  const helperText =
    validationError ||
    (isLoading
      ? `Loading ${labels.plural.toLowerCase()}...`
      : isComplete && options.length === 0
        ? `No ${labels.plural.toLowerCase()} available.`
        : undefined);

  return (
    <div className={`min-w-0 space-y-1.5 ${className}`}>
      <label
        htmlFor={inputId}
        className={
          showLabel
            ? "block text-sm font-medium text-slate-700 dark:text-slate-300"
            : "sr-only"
        }
      >
        {labels.singular}
      </label>

      <select
        id={inputId}
        value={value ?? ""}
        disabled={disabled || (isLoading && options.length === 0 && !value)}
        aria-invalid={Boolean(validationError)}
        aria-describedby={helperText ? descriptionId : undefined}
        onChange={(event) => {
          onChange(event.target.value || null);
        }}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-900 dark:text-slate-200 ${
          validationError
            ? "border-red-400"
            : "border-slate-200 dark:border-slate-700"
        }`}
      >
        <option value="">{labels.all}</option>

        {isMissing && (
          <option value={value ?? ""}>
            {isComplete ? `Unavailable ${type}` : `Selected ${type}`}
          </option>
        )}

        {groups.active.length > 0 && (
          <optgroup label={labels.active}>
            {groups.active.map((option) => (
              <option key={option.id} value={option.value}>
                {option.name}
              </option>
            ))}
          </optgroup>
        )}

        {groups.inactive.length > 0 && (
          <optgroup label={labels.inactive}>
            {groups.inactive.map((option) => (
              <option key={option.id} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>

      {helperText && (
        <p
          id={descriptionId}
          className={`text-xs ${
            validationError
              ? "text-red-600 dark:text-red-400"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {helperText}
        </p>
      )}
    </div>
  );
}
