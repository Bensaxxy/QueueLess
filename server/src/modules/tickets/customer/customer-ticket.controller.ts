
import type {
  Request,
  Response,
} from "express";

import { ApiError } from "../../../utils/api-error";

import { ApiResponse } from "../../../utils/api-response";

import { ticketAccessTokenSchema } from "../ticket.validation";

import {
  customerTicketParamsSchema,
} from "./customer-ticket.validation";

import {
  CUSTOMER_TICKET_CONFIG,
  CUSTOMER_TICKET_ERROR_CODES,
} from "./customer-ticket.constants";

import {
  getCustomerTicket,
  cancelCustomerTicket,
} from "./customer-ticket.service";

const getTicketCredentials = (
  req: Request
): {
  ticketId: string;

  accessToken: string;
} => {
  const params =
    customerTicketParamsSchema.parse(
      req.params
    );

  const accessTokenResult =
    ticketAccessTokenSchema.safeParse(
      req.get(
        CUSTOMER_TICKET_CONFIG.ACCESS_TOKEN_HEADER
      )
    );

  if (!accessTokenResult.success) {
    throw new ApiError(
      400,

      "A valid ticket access credential is required.",

      [],

      CUSTOMER_TICKET_ERROR_CODES.INVALID_ACCESS_TOKEN
    );
  }

  return {
    ticketId:
      params.ticketId,

    accessToken:
      accessTokenResult.data,
  };
};

export const getCustomerTicketController =
  async (
    req: Request,

    res: Response
  ): Promise<void> => {
    res.setHeader(
      "Cache-Control",

      "no-store"
    );

    const {
      ticketId,

      accessToken,
    } = getTicketCredentials(req);

    const result =
      await getCustomerTicket(
        ticketId,

        accessToken
      );

    res.status(200).json(
      new ApiResponse(
        200,

        "Ticket retrieved successfully.",

        result
      )
    );
  };

export const cancelCustomerTicketController =
  async (
    req: Request,

    res: Response
  ): Promise<void> => {
    res.setHeader(
      "Cache-Control",

      "no-store"
    );

    const {
      ticketId,

      accessToken,
    } = getTicketCredentials(req);

    const result =
      await cancelCustomerTicket(
        ticketId,

        accessToken
      );

    const message =
      result.alreadyCancelled
        ? "This ticket has already been cancelled."
        : "You have successfully left the queue.";

    res.status(200).json(
      new ApiResponse(
        200,

        message,

        result
      )
    );
  };
