import { useEffect } from "react";

import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  X,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import { EXECUTION_ACTION_CONFIG } from "../constants/execution-actions.constants";

import type { ExecutionActionFeedback as Feedback } from "../types/execution-actions.types";

interface ExecutionActionFeedbackProps {
  feedback: Feedback | null;

  hasUncertainRequest: boolean;

  isActionPending: boolean;

  isOnline: boolean;

  onDismiss: () => void;

  onRetry: () => void;
}

const FEEDBACK_STYLES = {
  success: {
    container: "border-emerald-200 bg-emerald-50",

    icon: "text-emerald-600",

    title: "text-emerald-900",

    message: "text-emerald-700",

    Icon: CheckCircle2,
  },

  warning: {
    container: "border-amber-200 bg-amber-50",

    icon: "text-amber-600",

    title: "text-amber-900",

    message: "text-amber-700",

    Icon: AlertTriangle,
  },

  error: {
    container: "border-red-200 bg-red-50",

    icon: "text-red-600",

    title: "text-red-900",

    message: "text-red-700",

    Icon: AlertCircle,
  },
} as const;

export default function ExecutionActionFeedback({
  feedback,
  hasUncertainRequest,
  isActionPending,
  isOnline,
  onDismiss,
  onRetry,
}: ExecutionActionFeedbackProps) {
  useEffect(() => {
    if (!feedback || feedback.type !== "success" || hasUncertainRequest) {
      return;
    }

    const timeout = window.setTimeout(
      onDismiss,
      EXECUTION_ACTION_CONFIG.FEEDBACK_DURATION,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [feedback, hasUncertainRequest, onDismiss]);

  if (!feedback && !hasUncertainRequest) {
    return null;
  }

  const visibleFeedback = feedback ?? {
    type: "warning" as const,

    title: "Confirming previous operation",

    message: "Please wait while the previous request is being confirmed.",
  };

  const styles = FEEDBACK_STYLES[visibleFeedback.type];

  const Icon = styles.Icon;

  return (
    <div
      role={visibleFeedback.type === "success" ? "status" : "alert"}
      className={`rounded-xl border p-4 ${styles.container}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 size-5 shrink-0 ${styles.icon}`} />

        <div className="min-w-0 flex-1">
          <h3 className={`text-sm font-semibold ${styles.title}`}>
            {visibleFeedback.title}
          </h3>

          <p className={`mt-1 text-sm leading-6 ${styles.message}`}>
            {visibleFeedback.message}
          </p>

          {hasUncertainRequest && (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={isActionPending || !isOnline}
                onClick={onRetry}
              >
                <RefreshCw
                  className={`size-4 ${isActionPending ? "animate-spin" : ""}`}
                />

                {isActionPending ? "Confirming..." : "Retry previous request"}
              </Button>

              {!isOnline && (
                <p className="mt-2 text-xs text-amber-700">
                  Reconnect to the internet to confirm this operation.
                </p>
              )}
            </div>
          )}
        </div>

        {!hasUncertainRequest && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className={`flex size-7 shrink-0 items-center justify-center rounded-lg transition hover:bg-black/5 ${styles.icon}`}
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
