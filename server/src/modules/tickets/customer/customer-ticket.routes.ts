
import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { asyncHandler } from "../../../utils/async-handler";

import {
  CUSTOMER_TICKET_CONFIG,
} from "./customer-ticket.constants";

import {
  getCustomerTicketController,
  cancelCustomerTicketController,
} from "./customer-ticket.controller";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader(
    "Cache-Control",

    "no-store"
  );

  next();
});

const customerTicketReadLimiter =
  rateLimit({
    windowMs:
      CUSTOMER_TICKET_CONFIG.READ_RATE_LIMIT_WINDOW_MS,

    limit:
      CUSTOMER_TICKET_CONFIG.READ_RATE_LIMIT,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
      success: false,

      statusCode: 429,

      message:
        "Too many ticket requests. Please try again shortly.",
    },
  });

const customerTicketCancelLimiter =
  rateLimit({
    windowMs:
      CUSTOMER_TICKET_CONFIG.CANCEL_RATE_LIMIT_WINDOW_MS,

    limit:
      CUSTOMER_TICKET_CONFIG.CANCEL_RATE_LIMIT,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
      success: false,

      statusCode: 429,

      message:
        "Too many cancellation attempts. Please try again later.",
    },
  });

router.get(
  "/:ticketId",

  customerTicketReadLimiter,

  asyncHandler(
    getCustomerTicketController
  )
);

router.post(
  "/:ticketId/cancel",

  customerTicketCancelLimiter,

  asyncHandler(
    cancelCustomerTicketController
  )
);

export default router;
