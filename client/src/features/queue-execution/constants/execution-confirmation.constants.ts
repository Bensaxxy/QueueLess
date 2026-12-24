import type { ExecutionAction } from "../types/execution-actions.types";

import type {
  ConfirmableExecutionAction,
  ExecutionConfirmationConfig,
} from "../types/execution-confirmation.types";

export const EXECUTION_CONFIRMATION_CONFIG: Record<
  ConfirmableExecutionAction,
  ExecutionConfirmationConfig
> = {
  COMPLETE_SERVICE: {
    title: "Complete service?",

    description:
      "Confirm that this customer has received their requested service.",

    consequence:
      "The ticket will be marked as completed and a queue space will become available.",

    confirmLabel: "Complete service",

    pendingLabel: "Completing service...",

    destructive: false,
  },

  SKIP_CUSTOMER: {
    title: "Skip customer?",

    description: "Skip this customer if they are unavailable for service.",

    consequence:
      "The customer will move to history, freeing a queue space. You can return them to the waiting queue later.",

    confirmLabel: "Skip customer",

    pendingLabel: "Skipping customer...",

    destructive: false,
  },

  CANCEL_TICKET: {
    title: "Cancel ticket?",

    description:
      "Cancel this customer's ticket and remove them from the active queue.",

    consequence:
      "This action cannot be undone. The customer will need to obtain a new ticket.",

    confirmLabel: "Cancel ticket",

    pendingLabel: "Cancelling ticket...",

    destructive: true,
  },

  REQUEUE_CUSTOMER: {
    title: "Return customer to queue?",

    description: "Return this skipped customer to the waiting queue.",

    consequence:
      "The customer will be placed at the end of the waiting queue, occupying an available queue space.",

    confirmLabel: "Return to queue",

    pendingLabel: "Returning customer...",

    destructive: false,
  },
};

export const requiresExecutionConfirmation = (
  action: ExecutionAction,
): action is ConfirmableExecutionAction => {
  return (
    action === "COMPLETE_SERVICE" ||
    action === "SKIP_CUSTOMER" ||
    action === "CANCEL_TICKET" ||
    action === "REQUEUE_CUSTOMER"
  );
};
