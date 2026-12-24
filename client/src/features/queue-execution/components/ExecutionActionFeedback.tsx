import { useEffect, useRef } from "react";

import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  X,
  WifiOff,
} from "lucide-react";

import Button from "../../../components/ui/Button";

import { EXECUTION_ACTION_CONFIG } from "../constants/execution-actions.constants";

import type { ExecutionActionFeedback as Feedback } from "../types/execution-actions.types";

interface ExecutionActionFeedbackProps {
  feedback: Feedback | null;
  hasUncertainRequest: boolean;
  isActionPending: boolean;
  isOnline: boolean;
  recoveryBlocked?: boolean;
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
  recoveryBlocked = false,
  onDismiss,
  onRetry,
}: ExecutionActionFeedbackProps) {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  const canDismiss =
    !hasUncertainRequest && !recoveryBlocked && !isActionPending;

  useEffect(() => {
    if (!feedback || feedback.type !== "success" || !canDismiss) {
      return;
    }

    const timeout = window.setTimeout(
      () => dismissRef.current(),
      EXECUTION_ACTION_CONFIG.FEEDBACK_DURATION,
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [feedback, canDismiss]);

  if (!feedback && !hasUncertainRequest && !recoveryBlocked) {
    return null;
  }

  const visibleFeedback = feedback ?? {
    type: "warning" as const,

    title: hasUncertainRequest
      ? "Unconfirmed customer action"
      : "Customer execution unavailable",

    message: hasUncertainRequest
      ? "Recover the previous request before processing another customer."
      : "Resolve the recovery issue before continuing.",
  };

  const styles = FEEDBACK_STYLES[visibleFeedback.type];

  const Icon = styles.Icon;

  return (
    <section
      aria-label="Execution feedback"
      className={`min-w-0 rounded-xl border p-4 ${styles.container}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className={`mt-0.5 size-5 shrink-0 ${styles.icon}`}
        />

        <div className="min-w-0 flex-1">
          <div
            role={visibleFeedback.type === "success" ? "status" : "alert"}
            aria-atomic="true"
          >
            <h3 className={`break-words text-sm font-semibold ${styles.title}`}>
              {visibleFeedback.title}
            </h3>

            <p
              className={`mt-1 break-words text-sm leading-6 ${styles.message}`}
            >
              {visibleFeedback.message}
            </p>
          </div>

          {hasUncertainRequest && (
            <div className="mt-4 space-y-3">
              <Button
                variant="outline"
                disabled={isActionPending || !isOnline}
                onClick={onRetry}
                className="min-h-11 w-full sm:w-auto"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`size-4 ${
                    isActionPending
                      ? "animate-spin motion-reduce:animate-none"
                      : ""
                  }`}
                />

                {isActionPending ? "Confirming..." : "Recover previous action"}
              </Button>

              {!isOnline && (
                <div className="flex items-start gap-2 text-xs leading-5 text-amber-800">
                  <WifiOff
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />

                  <span>
                    Reconnect to the internet to recover this operation.
                  </span>
                </div>
              )}

              <p className="text-xs leading-5 text-gray-600">
                Recovery uses the original request rather than creating a new
                customer action.
              </p>
            </div>
          )}
        </div>

        {canDismiss && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className={`flex size-11 shrink-0 items-center justify-center rounded-lg transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${styles.icon}`}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
