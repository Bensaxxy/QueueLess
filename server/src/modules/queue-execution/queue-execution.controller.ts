import type { Request, Response } from "express";

import { ApiError } from "../../utils/api-error";

import { ApiResponse } from "../../utils/api-response";

import {
  executionQueueParamsSchema,
  executionTicketParamsSchema,
  executionTicketListQuerySchema,
} from "./queue-execution.validation";

import {
  getQueueExecutionOverview,
  getQueueTickets,
  getQueueTicketById,
} from "./queue-execution.service";

import {
  callNextCustomer,
  startCustomerService,
} from "./queue-execution-action.service";

const getAuthenticatedUserId = (req: Request): string => {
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

  const { queueId } = executionQueueParamsSchema.parse(req.params);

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

  const { queueId } = executionQueueParamsSchema.parse(req.params);

  const params = executionTicketListQuerySchema.parse(req.query);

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

  const { queueId, ticketId } = executionTicketParamsSchema.parse(req.params);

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

  const { queueId } = executionQueueParamsSchema.parse(req.params);

  const result = await callNextCustomer(
    userId,

    queueId,
  );

  res.status(200).json(
    new ApiResponse(
      200,

      `${result.ticket.ticketCode} has been called successfully.`,

      result,
    ),
  );
};

// --------------------------------------------------
// Start service
// --------------------------------------------------

export const startCustomerServiceController = async (
  req: Request,

  res: Response,
): Promise<void> => {
  const userId = getAuthenticatedUserId(req);

  const { queueId, ticketId } = executionTicketParamsSchema.parse(req.params);

  const result = await startCustomerService(
    userId,

    queueId,

    ticketId,
  );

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
