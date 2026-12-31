import type { Request, Response } from "express";

import { ApiError } from "../../utils/api-error";

import { ApiResponse } from "../../utils/api-response";

import {
  executionQueueParamsSchema,
  executionTicketParamsSchema,
  executionTicketListQuerySchema,
  executionActionBodySchema,
} from "./queue-execution.validation";

import {
  getQueueExecutionOverview,
  getQueueTickets,
  getQueueTicketById,
} from "./queue-execution.service";

import {
  callNextCustomer,
  startCustomerService,
  completeCustomerService,
  skipCustomer,
  cancelBusinessTicket,
  requeueCustomer,
} from "./queue-execution-action.service";
import { publishTicketExecutionChanged } from "../realtime/events";
import type { IdempotentExecutionActionResponse } from "./queue-execution.types";
import { recordBusinessAudit } from "../team/team.service";

const publishExecutionResult = (
  response: IdempotentExecutionActionResponse,
  userId: string,
): void => {
  if (response.replayed || response.alreadyApplied) return;
  void recordBusinessAudit(
    userId,
    response.ticket.businessId,
    `ticket.${response.action.toLowerCase()}`,
    "ticket",
    response.ticket.id,
    { queueId: response.ticket.queueId, executionRevision: response.executionRevision },
    response.requestId,
  ).catch(() => {
    // Auditing must not turn an already committed ticket action into a failed response.
  });
  publishTicketExecutionChanged({
    businessId: response.ticket.businessId,
    queueId: response.ticket.queueId,
    ticketId: response.ticket.id,
    action: response.action,
    executionRevision: response.executionRevision,
    requestId: response.requestId,
    replayed: response.replayed,
    alreadyApplied: response.alreadyApplied,
  });
};

// --------------------------------------------------
// Authentication helper
// --------------------------------------------------

const getAuthenticatedUserId = (
  req: Request,
): string => {
  if (!req.user?.userId) {
    throw new ApiError(
      401,

      "Authentication required.",
    );
  }

  return req.user.userId;
};

// --------------------------------------------------
// Get execution overview
// --------------------------------------------------

export const getQueueExecutionOverviewController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId } =
    executionQueueParamsSchema.parse(req.params);

  const result = await getQueueExecutionOverview(
    userId,

    queueId,
  );

  res.status(200).json(
    new ApiResponse(
      200,

      "Queue execution overview retrieved successfully.",

      result,
    ),
  );
};

// --------------------------------------------------
// Get queue tickets
// --------------------------------------------------

export const getQueueTicketsController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId } =
    executionQueueParamsSchema.parse(req.params);

  const params =
    executionTicketListQuerySchema.parse(req.query);

  const result = await getQueueTickets(
    userId,

    queueId,

    params,
  );

  res.status(200).json(
    new ApiResponse(
      200,

      "Queue tickets retrieved successfully.",

      result,
    ),
  );
};

// --------------------------------------------------
// Get individual ticket
// --------------------------------------------------

export const getQueueTicketByIdController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const result = await getQueueTicketById(
    userId,

    queueId,

    ticketId,
  );

  res.status(200).json(
    new ApiResponse(
      200,

      "Ticket retrieved successfully.",

      result,
    ),
  );
};

// --------------------------------------------------
// Call next customer
// --------------------------------------------------

export const callNextCustomerController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId } =
    executionQueueParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await callNextCustomer(
    userId,

    queueId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      `${result.ticket.ticketCode} has been called successfully.`,

      result,
    ),
  );
};

// --------------------------------------------------
// Start customer service
// --------------------------------------------------

export const startCustomerServiceController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await startCustomerService(
    userId,

    queueId,

    ticketId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      result.alreadyApplied
        ? "Service has already started."
        : "Customer service started successfully.",

      result,
    ),
  );
};

// --------------------------------------------------
// Complete customer service
// --------------------------------------------------

export const completeCustomerServiceController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await completeCustomerService(
    userId,

    queueId,

    ticketId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      result.alreadyApplied
        ? "This customer's service has already been completed."
        : "Customer service completed successfully.",

      result,
    ),
  );
};

// --------------------------------------------------
// Skip customer
// --------------------------------------------------

export const skipCustomerController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await skipCustomer(
    userId,

    queueId,

    ticketId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      result.alreadyApplied
        ? "This customer has already been skipped."
        : `${result.ticket.ticketCode} has been skipped successfully.`,

      result,
    ),
  );
};

// --------------------------------------------------
// Cancel customer ticket
// --------------------------------------------------

export const cancelBusinessTicketController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await cancelBusinessTicket(
    userId,

    queueId,

    ticketId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      result.alreadyApplied
        ? "This ticket has already been cancelled."
        : `${result.ticket.ticketCode} has been cancelled successfully.`,

      result,
    ),
  );
};

// --------------------------------------------------
// Requeue skipped customer
// --------------------------------------------------

export const requeueCustomerController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } =
    executionTicketParamsSchema.parse(req.params);

  const input =
    executionActionBodySchema.parse(req.body);

  const result = await requeueCustomer(
    userId,

    queueId,

    ticketId,

    input,
  );
  publishExecutionResult(result, userId);

  res.status(200).json(
    new ApiResponse(
      200,

      result.alreadyApplied
        ? "This customer is already waiting in the queue."
        : `${result.ticket.ticketCode} has been returned to the waiting queue successfully.`,

      result,
    ),
  );
};
