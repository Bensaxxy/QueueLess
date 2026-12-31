import { Types, type ClientSession } from "mongoose";

import { ApiError } from "../../utils/api-error";

import { QueueExecutionRequest } from "./queue-execution-request.model";

import {
  QUEUE_EXECUTION_CONFIG,
  QUEUE_EXECUTION_ERROR_CODES,
} from "./queue-execution.constants";

import { getOwnedExecutionQueue } from "./queue-execution.service";

import { withExecutionTransaction } from "./queue-execution.transaction";

import {
  createExecutionRequestFingerprint,
  executionFingerprintsMatch,
} from "./queue-execution-idempotency.utils";

import type {
  QueueExecutionAction,
  QueueExecutionActionInput,
  QueueExecutionActionResponse,
  IdempotentExecutionActionResponse,
} from "./queue-execution.types";
import { recordNotificationEvent } from "../notifications/notification-events";
import type { NotificationOutboxEventType } from "../notifications/notifications.constants";

interface IdempotentExecutionOptions {
  userId: string;

  queueId: string;

  ticketId?: string;

  action: QueueExecutionAction;

  input: QueueExecutionActionInput;
}

type ExecutionCallback = (
  session: ClientSession,
) => Promise<QueueExecutionActionResponse>;

const isIdempotencyDuplicateError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  const mongoError = error as {
    code?: number;

    message?: string;
  };

  return (
    mongoError.code === 11000 &&
    typeof mongoError.message === "string" &&
    mongoError.message.includes(QUEUE_EXECUTION_CONFIG.IDEMPOTENCY_INDEX_NAME)
  );
};

const executeRequestTransaction = async (
  options: IdempotentExecutionOptions,

  execute: ExecutionCallback,

  replayOnly = false,
): Promise<IdempotentExecutionActionResponse> => {
  return withExecutionTransaction(async (session) => {
    const { businessId, queue } = await getOwnedExecutionQueue(
      options.userId,

      options.queueId,

      session,
    );

    const requestId = options.input.requestId.toLowerCase();

    const actorId = new Types.ObjectId(options.userId);

    const ticketId = options.ticketId
      ? new Types.ObjectId(options.ticketId)
      : null;

    const requestFingerprint = createExecutionRequestFingerprint({
      businessId: businessId.toString(),

      queueId: queue._id.toString(),

      actorId: actorId.toString(),

      ticketId: ticketId?.toString() ?? null,

      action: options.action,

      expectedRevision: options.input.expectedRevision,
    });

    const existingRequest = await QueueExecutionRequest.findOne({
      businessId,

      queueId: queue._id,

      requestId,
    })
      .select("+requestFingerprint +response")
      .session(session)
      .lean();

    if (existingRequest) {
      const matches = executionFingerprintsMatch(
        existingRequest.requestFingerprint,

        requestFingerprint,
      );

      if (!matches) {
        throw new ApiError(
          409,

          "This execution request identifier has already been used for a different operation.",

          [],

          QUEUE_EXECUTION_ERROR_CODES.IDEMPOTENCY_REQUEST_CONFLICT,
        );
      }

      if (!existingRequest.response) {
        throw new ApiError(
          409,

          "The original execution response is unavailable. Refresh the queue before continuing.",

          [],

          QUEUE_EXECUTION_ERROR_CODES.IDEMPOTENCY_RESPONSE_UNAVAILABLE,
        );
      }

      return {
        ...existingRequest.response,

        requestId,

        replayed: true,
      };
    }

    if (replayOnly) {
      throw new ApiError(
        409,

        "The original execution request could not be retrieved. Refresh the queue before continuing.",

        [],

        QUEUE_EXECUTION_ERROR_CODES.IDEMPOTENCY_RESPONSE_UNAVAILABLE,
      );
    }

    const response = await execute(session);

    const notificationEvent: Record<QueueExecutionAction, NotificationOutboxEventType> = {
      CALL_NEXT: "ticket.called",
      START_SERVICE: "ticket.started",
      COMPLETE_SERVICE: "ticket.completed",
      SKIP_CUSTOMER: "ticket.skipped",
      CANCEL_TICKET: "ticket.cancelled",
      REQUEUE_CUSTOMER: "ticket.requeued",
    };
    const eventType = notificationEvent[options.action];
    const eventTicketId = response.ticket?.id && Types.ObjectId.isValid(response.ticket.id)
      ? new Types.ObjectId(response.ticket.id)
      : ticketId;
    if (eventTicketId) {
      await recordNotificationEvent({
        eventType,
        businessId,
        queueId: queue._id,
        ticketId: eventTicketId,
        actorType: "business",
        sourceEventId: requestId,
      }, session);
    }

    const expiresAt = new Date(
      Date.now() + QUEUE_EXECUTION_CONFIG.IDEMPOTENCY_RETENTION_MS,
    );

    const executionRequest = new QueueExecutionRequest({
      businessId,

      queueId: queue._id,

      actorId,

      ticketId,

      requestId,

      requestFingerprint,

      action: options.action,

      expectedRevision: options.input.expectedRevision,

      response,

      expiresAt,
    });

    await executionRequest.save({
      session,
    });

    return {
      ...response,

      requestId,

      replayed: false,
    };
  });
};

export const executeIdempotentAction = async (
  options: IdempotentExecutionOptions,

  execute: ExecutionCallback,
): Promise<IdempotentExecutionActionResponse> => {
  try {
    return await executeRequestTransaction(
      options,

      execute,
    );
  } catch (error: unknown) {
    if (!isIdempotencyDuplicateError(error)) {
      throw error;
    }

    // A concurrent request may have committed
    // the same identifier before this transaction.
    //
    // Start a fresh transaction to retrieve
    // the winning request's recorded response.
    //
    // Do not execute the action again.

    return executeRequestTransaction(
      options,

      execute,

      true,
    );
  }
};
