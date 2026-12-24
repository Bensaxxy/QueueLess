import { isAxiosError } from "axios";

import { EXECUTION_ACTION_ERROR_CODES } from "../constants/execution-actions.constants";

import type { BusinessTicket } from "../types/queue-execution.types";

import type {
  ExecutionAction,
  ExecutionActionResponse,
  ExecutionActionFeedback,
} from "../types/execution-actions.types";

// --------------------------------------------------
// Secure UUID generation
// --------------------------------------------------

export const generateExecutionRequestId = (): string => {
  const crypto = globalThis.crypto;

  if (!crypto) {
    throw new Error("Secure request generation is unavailable.");
  }

  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  if (typeof crypto.getRandomValues !== "function") {
    throw new Error("Secure random values are unavailable.");
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16));

  bytes[6] = (bytes[6]! & 0x0f) | 0x40;

  bytes[8] = (bytes[8]! & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return [
    hex.slice(0, 8),

    hex.slice(8, 12),

    hex.slice(12, 16),

    hex.slice(16, 20),

    hex.slice(20),
  ].join("-");
};

// --------------------------------------------------
// Revision validation
// --------------------------------------------------

export const isValidExecutionRevision = (revision: number): boolean => {
  return Number.isSafeInteger(revision) && revision >= 0;
};

// --------------------------------------------------
// Ticket action permissions
// --------------------------------------------------

export const isExecutionActionAllowed = (
  action: ExecutionAction,
  ticket: BusinessTicket,
): boolean => {
  switch (action) {
    case "CALL_NEXT":
      return ticket.status === "WAITING" && ticket.actions.canCall;

    case "START_SERVICE":
      return ticket.status === "CALLED" && ticket.actions.canStart;

    case "COMPLETE_SERVICE":
      return ticket.status === "IN_SERVICE" && ticket.actions.canComplete;

    case "SKIP_CUSTOMER":
      return ticket.status === "CALLED" && ticket.actions.canSkip;

    case "CANCEL_TICKET":
      return (
        (ticket.status === "WAITING" || ticket.status === "CALLED") &&
        ticket.actions.canCancel
      );

    case "REQUEUE_CUSTOMER":
      return ticket.status === "SKIPPED" && ticket.actions.canRequeue;

    default:
      return false;
  }
};

// --------------------------------------------------
// Success feedback
// --------------------------------------------------

export const getExecutionSuccessFeedback = (
  response: ExecutionActionResponse,
): ExecutionActionFeedback => {
  const ticketCode = response.ticket.ticketCode;

  if (response.replayed) {
    return {
      type: "success",

      title: "Request confirmed",

      message:
        "The previous operation was successfully confirmed. The latest queue information is being retrieved.",
    };
  }

  if (response.alreadyApplied) {
    return {
      type: "success",

      title: "Already processed",

      message: `${ticketCode} is already in the requested state.`,
    };
  }

  switch (response.action) {
    case "CALL_NEXT":
      return {
        type: "success",

        title: "Customer called",

        message: `${ticketCode} has been called successfully.`,
      };

    case "START_SERVICE":
      return {
        type: "success",

        title: "Service started",

        message: `Service has started for ${ticketCode}.`,
      };

    case "COMPLETE_SERVICE":
      return {
        type: "success",

        title: "Service completed",

        message: `${ticketCode} has been successfully served.`,
      };

    case "SKIP_CUSTOMER":
      return {
        type: "success",

        title: "Customer skipped",

        message: `${ticketCode} has been moved to customer history.`,
      };

    case "CANCEL_TICKET":
      return {
        type: "success",

        title: "Ticket cancelled",

        message: `${ticketCode} has been cancelled successfully.`,
      };

    case "REQUEUE_CUSTOMER":
      return {
        type: "success",

        title: "Customer returned to queue",

        message: `${ticketCode} has been returned to the end of the waiting queue.`,
      };
  }
};

// --------------------------------------------------
// Ambiguous request outcome
// --------------------------------------------------

export const isUncertainExecutionError = (error: unknown): boolean => {
  if (!isAxiosError(error)) {
    return true;
  }

  if (!error.response) {
    return true;
  }

  const status = error.response.status;

  return status === 408 || status >= 500;
};

// --------------------------------------------------
// Error feedback
// --------------------------------------------------

interface ExecutionApiError {
  message?: string;

  code?: string;
}

export const getExecutionErrorFeedback = (
  error: unknown,
): ExecutionActionFeedback => {
  if (isUncertainExecutionError(error)) {
    return {
      type: "warning",

      title: "Operation not confirmed",

      message:
        "The operation may have been processed. Retry the same request to confirm its outcome without creating a duplicate operation.",
    };
  }

  if (!isAxiosError<ExecutionApiError>(error)) {
    return {
      type: "error",

      title: "Unable to process request",

      message: "An unexpected error occurred.",
    };
  }

  const status = error.response?.status;

  const code = error.response?.data?.code;

  switch (code) {
    case EXECUTION_ACTION_ERROR_CODES.STALE_EXECUTION_REQUEST:
      return {
        type: "warning",

        title: "Queue information changed",

        message:
          "The queue has changed since your last update. Review the refreshed information before trying again.",
      };

    case EXECUTION_ACTION_ERROR_CODES.ACTIVE_CUSTOMER_EXISTS:
      return {
        type: "warning",

        title: "Customer already active",

        message:
          "Finish processing the current customer before calling another customer.",
      };

    case EXECUTION_ACTION_ERROR_CODES.NO_WAITING_CUSTOMERS:
      return {
        type: "warning",

        title: "No waiting customers",

        message: "There are currently no customers waiting in this queue.",
      };

    case EXECUTION_ACTION_ERROR_CODES.QUEUE_CAPACITY_REACHED:
      return {
        type: "warning",

        title: "Queue is full",

        message: "Free up queue capacity before returning this customer.",
      };

    case EXECUTION_ACTION_ERROR_CODES.INVALID_TICKET_TRANSITION:
      return {
        type: "warning",

        title: "Action no longer available",

        message:
          "The customer's status has changed or does not allow this operation.",
      };

    case EXECUTION_ACTION_ERROR_CODES.INCONSISTENT_QUEUE_STATE:
      return {
        type: "error",

        title: "Queue execution unavailable",

        message:
          "An inconsistency was detected in the queue. Execution has been temporarily blocked.",
      };

    case EXECUTION_ACTION_ERROR_CODES.QUEUE_EXECUTION_CONFLICT:
      return {
        type: "warning",

        title: "Queue update conflict",

        message:
          "Another operation changed the queue. Review the latest information and try again.",
      };

    case EXECUTION_ACTION_ERROR_CODES.IDEMPOTENCY_REQUEST_CONFLICT:
    case EXECUTION_ACTION_ERROR_CODES.IDEMPOTENCY_RESPONSE_UNAVAILABLE:
      return {
        type: "warning",

        title: "Request could not be confirmed",

        message:
          "Review the latest customer records before submitting another operation.",
      };

    case EXECUTION_ACTION_ERROR_CODES.QUEUE_CLOSED:
    case EXECUTION_ACTION_ERROR_CODES.QUEUE_ARCHIVED:
      return {
        type: "warning",

        title: "Queue unavailable",

        message:
          "This queue is closed or archived and cannot process customers.",
      };
  }

  if (status === 429) {
    return {
      type: "warning",

      title: "Too many requests",

      message: "Please wait briefly before performing another operation.",
    };
  }

  if (status === 401 || status === 403) {
    return {
      type: "error",

      title: "Access denied",

      message:
        "Your session or account permissions do not allow this operation.",
    };
  }

  if (status === 404) {
    return {
      type: "error",

      title: "Record unavailable",

      message: "The requested queue or customer could not be found.",
    };
  }

  return {
    type: "error",

    title: "Operation unsuccessful",

    message:
      error.response?.data?.message ||
      "Unable to process the requested operation.",
  };
};
