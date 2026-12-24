import { useCallback, useEffect, useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { executeQueueAction } from "../services/execution-actions.service";

import {
  generateExecutionRequestId,
  getExecutionSuccessFeedback,
  getExecutionErrorFeedback,
  isUncertainExecutionError,
  isExecutionActionAllowed,
  isValidExecutionRevision,
} from "../utils/execution-actions.utils";

import {
  readExecutionRequest,
  saveExecutionRequest,
  clearExecutionRequest,
  publishExecutionSyncEvent,
} from "../services/execution-storage.service";

import {
  getExecutionLockName,
  isValidExecutionScope,
} from "../utils/execution-sync.utils";

import {
  isValidResourceId,
  getExecutionErrorCode,
  getExecutionErrorStatus,
} from "../utils/queue-execution.utils";

import { EXECUTION_QUERY_KEYS } from "../constants/queue-execution.constants";

import { scheduleTicketExecutionSync } from "../../../lib/synchronization/ticket-cache-sync";

import type { TicketExecutionSyncAction } from "../../../lib/synchronization/ticket-sync.types";

import { useQueueExecutionSync } from "./useQueueExecutionSync";

import type {
  ExecutionAction,
  ExecutionActionContext,
  ExecutionActionRequest,
  ExecutionActionFeedback,
  ExecuteActionInput,
} from "../types/execution-actions.types";

import type { ExecutionRecoveryState } from "../types/execution-sync.types";

import type { QueueExecutionOverview } from "../types/queue-execution.types";

// --------------------------------------------------
// Recovery feedback
// --------------------------------------------------

const getRecoveryFeedback = (
  recovery: ExecutionRecoveryState,
): ExecutionActionFeedback | null => {
  switch (recovery.status) {
    case "pending":
      return {
        type: "warning",

        title: "Unconfirmed customer action",

        message:
          "A previous execution request could not be confirmed. Recover the original request before processing another customer.",
      };

    case "expired":
      return {
        type: "error",

        title: "Recovery request expired",

        message:
          "The original request is outside the safe recovery period. Verify the customer record before resolving this request. Do not repeat the operation blindly.",
      };

    case "invalid":
      return {
        type: "error",

        title: "Invalid recovery information",

        message:
          "The stored execution request could not be validated. Customer execution has been blocked to prevent unintended changes.",
      };

    case "unavailable":
      return {
        type: "error",

        title: "Request storage unavailable",

        message:
          "Enable browser storage before processing customers. QueueLess needs to preserve execution requests safely.",
      };

    default:
      return null;
  }
};

// --------------------------------------------------
// Errors that cannot safely resolve an old request
// --------------------------------------------------

const mustPreserveRecovery = (error: unknown): boolean => {
  const status = getExecutionErrorStatus(error);

  const code = getExecutionErrorCode(error);

  return (
    isUncertainExecutionError(error) ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 429 ||
    code === "IDEMPOTENCY_REQUEST_CONFLICT" ||
    code === "IDEMPOTENCY_RESPONSE_UNAVAILABLE"
  );
};

const TICKET_SYNC_ACTIONS: Record<ExecutionAction, TicketExecutionSyncAction> = {
  CALL_NEXT: "CALL_NEXT",
  START_SERVICE: "START_SERVICE",
  COMPLETE_SERVICE: "COMPLETE_SERVICE",
  SKIP_CUSTOMER: "SKIP_TICKET",
  CANCEL_TICKET: "CANCEL_TICKET",
  REQUEUE_CUSTOMER: "REQUEUE_TICKET",
};

// --------------------------------------------------
// Main execution hook
// --------------------------------------------------

export const useQueueExecutionActions = ({
  businessId,
  queueId,
  executionRevision,
  canExecute,
  isOnline,
}: ExecutionActionContext) => {
  const queryClient = useQueryClient();

  const executionLockRef = useRef(false);

  const scope = {
    businessId,

    queueId,
  };

  const isValidScope = isValidExecutionScope(scope);

  const [recovery, setRecovery] = useState<ExecutionRecoveryState>(() =>
    isValidScope ? readExecutionRequest(scope) : { status: "empty" },
  );

  const [isLocked, setIsLocked] = useState(false);

  const [pendingAction, setPendingAction] = useState<ExecutionAction | null>(
    null,
  );

  const [feedback, setFeedback] = useState<ExecutionActionFeedback | null>(
    null,
  );

  // --------------------------------------------------
  // Reload persisted recovery state
  // --------------------------------------------------

  const refreshRecovery = useCallback(() => {
    const currentScope = {
      businessId,

      queueId,
    };

    if (!isValidExecutionScope(currentScope)) {
      setRecovery({
        status: "empty",
      });

      return;
    }

    setRecovery(readExecutionRequest(currentScope));
  }, [businessId, queueId]);

  // Reevaluate expiration while the page
  // remains open.

  useEffect(() => {
    const interval = window.setInterval(refreshRecovery, 60_000);

    return () => {
      window.clearInterval(interval);
    };
  }, [refreshRecovery]);

  // --------------------------------------------------
  // Queue synchronization
  // --------------------------------------------------

  const { synchronizeQueue } = useQueueExecutionSync({
    businessId,

    queueId,

    enabled: isValidScope,

    onRecoveryChanged: refreshRecovery,
  });

  // --------------------------------------------------
  // Execution mutation
  // --------------------------------------------------

  const mutation = useMutation({
    mutationFn: executeQueueAction,

    retry: false,

    networkMode: "always",

    gcTime: 0,
  });

  // --------------------------------------------------
  // Acquire a browser-wide queue lock
  // --------------------------------------------------

  const withExecutionLock = async (
    operation: () => Promise<void>,
  ): Promise<void> => {
    if (executionLockRef.current) {
      return;
    }

    executionLockRef.current = true;

    setIsLocked(true);

    try {
      if (typeof navigator.locks !== "undefined") {
        await navigator.locks.request(
          getExecutionLockName(scope),

          {
            mode: "exclusive",

            ifAvailable: true,
          },

          async (lock) => {
            if (!lock) {
              setFeedback({
                type: "warning",

                title: "Queue action in progress",

                message:
                  "Another browser tab is currently processing an action for this queue.",
              });

              refreshRecovery();

              return;
            }

            await operation();
          },
        );
      } else {
        // Compatibility fallback.
        // Backend revisions and idempotency
        // remain authoritative.

        await operation();
      }
    } catch {
      setFeedback({
        type: "error",

        title: "Execution unavailable",

        message:
          "Unable to safely process this queue action. Refresh the queue and try again.",
      });
    } finally {
      executionLockRef.current = false;

      setIsLocked(false);

      setPendingAction(null);

      refreshRecovery();

      mutation.reset();
    }
  };

  // --------------------------------------------------
  // Resolve a persisted request
  // --------------------------------------------------

  const resolveRequest = (request: ExecutionActionRequest): boolean => {
    const cleared = clearExecutionRequest(
      scope,

      request.payload.requestId,
    );

    refreshRecovery();

    if (cleared) {
      publishExecutionSyncEvent(
        scope,

        "REQUEST_RESOLVED",
      );
    }

    return cleared;
  };

  // --------------------------------------------------
  // Submit an existing persisted request
  // --------------------------------------------------

  const submitRequest = async (
    request: ExecutionActionRequest,

    isRecovery: boolean,
  ): Promise<void> => {
    // Keep the identifiers associated with this request even if the user
    // navigates to another queue while the server response is in flight.
    const requestScope = {
      businessId,

      queueId: request.queueId,
    };

    if (!navigator.onLine || !isOnline) {
      refreshRecovery();

      return;
    }

    setPendingAction(request.action);

    setFeedback(null);

    let shouldResolve = false;

    try {
      const response = await mutation.mutateAsync(request);

      if (response.requestId !== request.payload.requestId) {
        setFeedback({
          type: "warning",

          title: "Unconfirmed response",

          message:
            "The server response could not be matched to the original execution request.",
        });

        return;
      }

      // Both normal submissions and recovery retries pass through this
      // confirmed response handler. The sync helper deduplicates replays.
      scheduleTicketExecutionSync(queryClient, {
        businessId: requestScope.businessId,

        queueId: requestScope.queueId,

        ticketId: response.ticket?.id,

        action: TICKET_SYNC_ACTIONS[response.action],

        requestId: response.requestId,

        executionRevision: response.executionRevision,

        replayed: response.replayed,

        alreadyApplied: response.alreadyApplied,
      });

      // Never replace the current queue cache
      // with a potentially historical mutation
      // response.

      shouldResolve = true;

      setFeedback(getExecutionSuccessFeedback(response));
    } catch (error) {
      const preserve = mustPreserveRecovery(error);

      // For recovery attempts, an arbitrary
      // error must not be treated as proof
      // that the original request never ran.

      const code = getExecutionErrorCode(error);

      const confirmedStaleRecovery =
        isRecovery &&
        code === "STALE_EXECUTION_REQUEST" &&
        getExecutionErrorStatus(error) === 409;

      shouldResolve = !preserve && (!isRecovery || confirmedStaleRecovery);

      setFeedback(getExecutionErrorFeedback(error));
    } finally {
      try {
        if (navigator.onLine) {
          await synchronizeQueue();
        }

        if (shouldResolve) {
          const cleared = resolveRequest(request);

          if (!cleared) {
            setFeedback({
              type: "warning",

              title: "Recovery record retained",

              message:
                "The request received a response, but its recovery record could not be cleared safely.",
            });
          }
        }
      } finally {
        publishExecutionSyncEvent(
          scope,

          "QUEUE_CHANGED",
        );

        refreshRecovery();
      }
    }
  };

  // --------------------------------------------------
  // Execute a new operation
  // --------------------------------------------------

  const executeAction = async ({
    action,
    ticket,
  }: ExecuteActionInput): Promise<void> => {
    if (!isValidScope || executionLockRef.current) {
      return;
    }

    if (!isOnline || !navigator.onLine) {
      setFeedback({
        type: "warning",

        title: "You're offline",

        message: "Reconnect to the internet before processing customers.",
      });

      return;
    }

    if (!canExecute || !isValidExecutionRevision(executionRevision)) {
      setFeedback({
        type: "warning",

        title: "Execution unavailable",

        message: "Refresh the queue before performing this operation.",
      });

      return;
    }

    if (
      ticket.queueId !== queueId ||
      ticket.businessId !== businessId ||
      !isValidResourceId(ticket.id)
    ) {
      setFeedback({
        type: "error",

        title: "Invalid customer record",

        message: "The selected customer does not belong to this queue.",
      });

      return;
    }

    if (!isExecutionActionAllowed(action, ticket)) {
      setFeedback({
        type: "warning",

        title: "Action unavailable",

        message:
          "The selected customer cannot perform this operation in their current state.",
      });

      return;
    }

    await withExecutionLock(async () => {
      // Read storage again after acquiring
      // the cross-tab lock.

      const existing = readExecutionRequest(scope);

      if (existing.status !== "empty") {
        setRecovery(existing);

        setFeedback(getRecoveryFeedback(existing));

        return;
      }

      if (!navigator.onLine) {
        return;
      }

      // Check the latest available cached
      // revision before creating the request.

      const overviewKey = EXECUTION_QUERY_KEYS.overview(businessId, queueId);

      const latestOverview =
        queryClient.getQueryData<QueueExecutionOverview>(overviewKey);

      const overviewState = queryClient.getQueryState(overviewKey);

      if (
        !latestOverview ||
        !overviewState ||
        overviewState.status !== "success" ||
        overviewState.isInvalidated ||
        latestOverview.queue.executionRevision !== executionRevision ||
        !latestOverview.queue.isActive ||
        !latestOverview.permissions.hasConsistentState ||
        !latestOverview.permissions.canProcessTickets
      ) {
        setFeedback({
          type: "warning",

          title: "Queue information changed",

          message:
            "Review the latest queue information before performing this operation.",
        });

        await synchronizeQueue();

        return;
      }

      if (
        action === "CALL_NEXT" &&
        (!latestOverview.permissions.canCallNext ||
          latestOverview.nextCustomer?.id !== ticket.id)
      ) {
        setFeedback({
          type: "warning",

          title: "Next customer changed",

          message: "Review the latest waiting customer before calling again.",
        });

        await synchronizeQueue();

        return;
      }

      let requestId: string;

      try {
        requestId = generateExecutionRequestId();
      } catch {
        setFeedback({
          type: "error",

          title: "Secure request unavailable",

          message: "Unable to generate a secure execution request identifier.",
        });

        return;
      }

      const request: ExecutionActionRequest = {
        queueId,

        action,

        ticketId: action === "CALL_NEXT" ? null : ticket.id,

        payload: {
          requestId,

          expectedRevision: executionRevision,
        },
      };

      // Persist before sending any mutation.

      try {
        saveExecutionRequest(
          scope,

          request,
        );
      } catch {
        refreshRecovery();

        setFeedback({
          type: "error",

          title: "Unable to save request",

          message:
            "The operation was not submitted because its recovery information could not be saved safely.",
        });

        return;
      }

      refreshRecovery();

      publishExecutionSyncEvent(
        scope,

        "REQUEST_SAVED",
      );

      await submitRequest(
        request,

        false,
      );
    });
  };

  // --------------------------------------------------
  // Retry original uncertain request
  // --------------------------------------------------

  const retryUncertainAction = async (): Promise<void> => {
    if (
      !isValidScope ||
      executionLockRef.current ||
      !isOnline ||
      !navigator.onLine
    ) {
      return;
    }

    await withExecutionLock(async () => {
      const existing = readExecutionRequest(scope);

      if (existing.status !== "pending") {
        setRecovery(existing);

        setFeedback(getRecoveryFeedback(existing));

        return;
      }

      // Preserve the original UUID,
      // action, ticket ID and revision.

      await submitRequest(
        existing.record.request,

        true,
      );
    });
  };

  // --------------------------------------------------
  // Dismiss feedback
  // --------------------------------------------------

  const dismissFeedback = () => {
    const existing = readExecutionRequest(scope);

    if (existing.status !== "empty") {
      return;
    }

    setFeedback(null);
  };

  const uncertainRequest =
    recovery.status === "pending" ? recovery.record.request : null;

  const recoveryBlocked = recovery.status !== "empty";

  const recoveryFeedback = getRecoveryFeedback(recovery);

  return {
    executeAction,

    retryUncertainAction,

    dismissFeedback,

    refreshRecovery,

    feedback: feedback ?? recoveryFeedback,

    recovery,

    recoveryBlocked,

    pendingAction,

    uncertainRequest,

    hasUncertainRequest: recovery.status === "pending",

    isActionPending: isLocked || mutation.isPending,

    isExecutionBlocked: isLocked || mutation.isPending || recoveryBlocked,
  };
};
