import { LoaderCircle } from "lucide-react";

interface LoadingStateProps {
  title?: string;

  description?: string;

  compact?: boolean;

  className?: string;
}

export default function LoadingState({
  title = "Loading...",

  description,

  compact = false,

  className = "",
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-3 px-4 text-center ${
        compact ? "min-h-32 py-6" : "min-h-[350px] py-12"
      } ${className}`}
    >
      <LoaderCircle
        size={compact ? 24 : 32}
        aria-hidden="true"
        className="text-blue-600 motion-safe:animate-spin"
      />

      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {title}
      </p>

      {description && (
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}
