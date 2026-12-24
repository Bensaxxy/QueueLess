import type {
  QueryClient,
} from "@tanstack/react-query";

import {
  getSessionIdentity,
  invalidateSession,
} from "./session-manager";

import type {
  SessionCleanupContext,
  SessionCleanupHandler,
  SessionEndReason,
} from "./session.types";

import {
  clearTicketSyncState,
} from "../synchronization/ticket-cache-sync";

const cleanupHandlers =
  new Set<SessionCleanupHandler>();

let pendingCleanup:
  Promise<void> | null = null;

export const registerSessionCleanup = (
  handler: SessionCleanupHandler,
): (() => void) => {
  cleanupHandlers.add(handler);

  return () => {
    cleanupHandlers.delete(handler);
  };
};

export const isSessionCleanupPending =
  (): boolean => {
    return pendingCleanup !== null;
  };

export const waitForSessionCleanup =
  async (): Promise<void> => {
    if (pendingCleanup) {
      await pendingCleanup;
    }
  };

export const cleanupAuthenticatedSession = (
  queryClient: QueryClient,

  reason: SessionEndReason,
): Promise<void> => {
  if (pendingCleanup) {
    return pendingCleanup;
  }

  const identity =
    getSessionIdentity();

  // Invalidate the session synchronously
  // before beginning asynchronous cleanup.

  invalidateSession();

  clearTicketSyncState();

  const context: SessionCleanupContext = {
    identity,
    reason,
  };

  const operation = Promise.resolve()
    .then(async () => {
      try {
        await queryClient.cancelQueries(
          {},
          {
            revert: false,
          },
        );
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn(
            "[Session query cancellation]",
            error,
          );
        }
      }

      try {
        const handlers = [
          ...cleanupHandlers,
        ];

        const results =
          await Promise.allSettled(
            handlers.map(
              (handler) =>
                Promise.resolve().then(
                  () => handler(context),
                ),
            ),
          );

        if (import.meta.env.DEV) {
          results.forEach((result) => {
            if (
              result.status === "rejected"
            ) {
              console.warn(
                "[Session cleanup handler]",
                result.reason,
              );
            }
          });
        }
      } finally {
        // Remove query and mutation caches.

        queryClient.clear();
      }
    });

  pendingCleanup = operation;

  const releaseCleanup = () => {
    if (pendingCleanup === operation) {
      pendingCleanup = null;
    }
  };

  void operation.then(
    releaseCleanup,
    releaseCleanup,
  );

  return operation;
};