import { useRef, useState } from "react";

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

import { EXECUTION_QUERY_KEYS } from "../constants/queue-execution.constants";

import { CUSTOMER_RECORDS_QUERY_KEYS } from "../constants/customer-records.constants";

import { QUEUE_QUERY_KEYS } from "../../queues/constants/queue.constants";

import type {
  ExecutionAction,
  ExecutionActionContext,
  ExecutionActionRequest,
  ExecutionActionFeedback,
  ExecuteActionInput,
} from "../types/execution-actions.types";

export const useQueueExecutionActions = ({
  businessId,
  queueId,
  executionRevision,
  canExecute,
  isOnline,
}: ExecutionActionContext) => {
  const queryClient = useQueryClient();

  const executionLockRef = useRef(false);

  const uncertainRequestRef = useRef<ExecutionActionRequest | null>(null);

  const [isLocked, setIsLocked] = useState(false);

  const [pendingAction, setPendingAction] = useState<ExecutionAction | null>(
    null,
  );

  const [uncertainRequest, setUncertainRequest] =
    useState<ExecutionActionRequest | null>(null);

  const [feedback, setFeedback] = useState<ExecutionActionFeedback | null>(
    null,
  );

  // --------------------------------------------------
  // Synchronize queue data
  // --------------------------------------------------

  const synchronizeQueue = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: EXECUTION_QUERY_KEYS.all,
      }),

      queryClient.invalidateQueries({
        queryKey: CUSTOMER_RECORDS_QUERY_KEYS.queue(businessId, queueId),
      }),

      queryClient.invalidateQueries({
        queryKey: QUEUE_QUERY_KEYS.business(businessId),
      }),
    ]);
  };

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
  // Submit an existing request
  // --------------------------------------------------

  const submitRequest = async (
    request: ExecutionActionRequest,
  ): Promise<void> => {
    if (executionLockRef.current || !isOnline) {
      return;
    }

    executionLockRef.current = true;

    setIsLocked(true);

    setPendingAction(request.action);

    setFeedback(null);

    try {
      const response = await mutation.mutateAsync(request);

      uncertainRequestRef.current = null;

      setUncertainRequest(null);

      setFeedback(getExecutionSuccessFeedback(response));
    } catch (error) {
      if (isUncertainExecutionError(error)) {
        uncertainRequestRef.current = request;

        setUncertainRequest(request);
      } else {
        uncertainRequestRef.current = null;

        setUncertainRequest(null);
      }

      setFeedback(getExecutionErrorFeedback(error));
    } finally {
      try {
        await synchronizeQueue();
      } finally {
        executionLockRef.current = false;

        setIsLocked(false);

        setPendingAction(null);

        mutation.reset();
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
    if (executionLockRef.current || uncertainRequestRef.current) {
      return;
    }

    if (!isOnline) {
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

    if (ticket.queueId !== queueId || ticket.businessId !== businessId) {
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

    let requestId: string;

    try {
      requestId = generateExecutionRequestId();
    } catch {
      setFeedback({
        type: "error",

        title: "Secure request unavailable",

        message:
          "Unable to generate a secure request identifier. Use a supported browser and secure connection.",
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

    await submitRequest(request);
  };

  // --------------------------------------------------
  // Retry an uncertain operation
  // --------------------------------------------------

  const retryUncertainAction = async (): Promise<void> => {
    const request = uncertainRequestRef.current;

    if (
      !request ||
      request.queueId !== queueId ||
      executionLockRef.current ||
      !isOnline
    ) {
      return;
    }

    // Reuse the original request ID,
    // action and expected revision.

    await submitRequest(request);
  };

  // --------------------------------------------------
  // Dismiss feedback
  // --------------------------------------------------

  const dismissFeedback = () => {
    if (uncertainRequestRef.current) {
      return;
    }

    setFeedback(null);
  };

  return {
    executeAction,

    retryUncertainAction,

    dismissFeedback,

    feedback,

    pendingAction,

    uncertainRequest,

    hasUncertainRequest: uncertainRequest !== null,

    isActionPending: isLocked || mutation.isPending,

    isExecutionBlocked:
      isLocked || mutation.isPending || uncertainRequest !== null,
  };
};
