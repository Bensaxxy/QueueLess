import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/api-response";

import { ApiError } from "../../utils/api-error";

import { publicQueueParamsSchema } from "../public-queues/public-queue.validation";

import { joinQueueSchema, ticketAccessTokenSchema } from "./ticket.validation";

import { joinQueue } from "./ticket.service";

export const joinQueueController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  res.setHeader("Cache-Control", "no-store");

  const params = publicQueueParamsSchema.parse(req.params);

  const input = joinQueueSchema.parse(req.body);

  const tokenResult = ticketAccessTokenSchema.safeParse(
    req.get("X-Ticket-Access-Token"),
  );

  if (!tokenResult.success) {
    throw new ApiError(
      400,

      "A valid ticket access credential is required.",

      [],

      "INVALID_TICKET_ACCESS_TOKEN",
    );
  }

  const result = await joinQueue(
    params.businessSlug,

    params.queueSlug,

    input,

    tokenResult.data,
  );

  const statusCode = result.alreadyCreated ? 200 : 201;

  const message = result.alreadyCreated
    ? "Your ticket has already been created."
    : "You have successfully joined the queue.";

  res.status(statusCode).json(
    new ApiResponse(
      statusCode,

      message,

      result,
    ),
  );
};
