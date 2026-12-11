import {
  forwardRef,
  useId,
  type ReactNode,
  type InputHTMLAttributes,
} from "react";

import { CircleAlert } from "lucide-react";

import { cn } from "../../lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      className,
      containerClassName,
      id,
      required,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();

    const inputId = id ?? generatedId;

    const errorId = `${inputId}-error`;

    const helperId = `${inputId}-helper`;

    const descriptionIds = [
      describedBy,
      error ? errorId : helperText ? helperId : undefined,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-foreground"
          >
            {label}

            {required && <span className="ml-1 text-danger">*</span>}
          </label>
        )}

        <div
          className={cn(
            "relative flex items-center",
            "rounded-xl border bg-white",
            "transition-all duration-200",
            "focus-within:ring-4",
            error
              ? "border-danger focus-within:ring-red-100"
              : "border-border focus-within:border-primary-600 focus-within:ring-primary-100",
            props.disabled && "bg-gray-50 opacity-60",
          )}
        >
          {leftIcon && (
            <div className="pointer-events-none absolute left-4 text-muted">
              {leftIcon}
            </div>
          )}

          <input
            {...props}
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={descriptionIds || undefined}
            className={cn(
              "h-12 w-full rounded-xl bg-transparent",
              "px-4 text-sm text-foreground",
              "placeholder:text-gray-400",
              "outline-none focus-visible:outline-none",
              "disabled:cursor-not-allowed",
              leftIcon && "pl-11",
              rightIcon && "pr-12",
              className,
            )}
          />

          {rightIcon && (
            <div className="absolute right-3 flex items-center text-muted">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <div
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-xs text-danger"
          >
            <CircleAlert
              size={14}
              className="mt-px shrink-0"
              aria-hidden="true"
            />

            <span>{error}</span>
          </div>
        ) : (
          helperText && (
            <p id={helperId} className="text-xs text-muted">
              {helperText}
            </p>
          )
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
