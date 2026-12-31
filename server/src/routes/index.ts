import { Router, type Request } from "express";

import { authenticate } from "../middleware/auth.middleware";

import { authorize } from "../middleware/authorize.middleware";

import { UserRole } from "../types/enums";

import { ApiError } from "../utils/api-error";

import { AUTH_MESSAGES } from "../modules/auth/auth.constants";

import { getMyBusiness } from "../modules/businesses/business.service";

import { createCustomersRouter } from "../modules/customers/customers.routes";

import healthRoutes from "./health.routes";

import authRoutes from "../modules/auth/auth.routes";

import businessRoutes from "../modules/businesses/business.routes";

import serviceRoutes from "../modules/services/service.routes";

import accountRoutes from "../modules/account/account.routes";

import queueRoutes from "../modules/queues/queue.routes";
import publicQueueRoutes from "../modules/public-queues/public-queue.routes";
import customerTicketRoutes from "../modules/tickets/customer/customer-ticket.routes";
import queueExecutionRoutes from "../modules/queue-execution/queue-execution.routes";
import analyticsRoutes from "../modules/analytics/analytics.routes";
import { createBusinessResourcesRouter } from "../modules/business/resources/business-resources.routes";
import realtimeRoutes from "../modules/realtime/realtime.routes";
import { businessNotificationsRouter, customerNotificationsRouter } from "../modules/notifications/notifications.routes";

const authorizeBusinessOwner = authorize(UserRole.BUSINESS_OWNER);

const resolveBusinessId = async (request: Request): Promise<string> => {
  const ownerId = request.user?.userId;

  if (!ownerId) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  const business = await getMyBusiness(ownerId);

  return business.id;
};

const customersRoutes = createCustomersRouter({
  authenticate,
  authorizeBusinessOwner,
  resolveBusinessId,
});

const router = Router();

router.use("/health", healthRoutes);

router.use("/auth", authRoutes);

router.use("/businesses", businessRoutes);

router.use("/services", serviceRoutes);

router.use("/account", accountRoutes);

router.use("/queues", queueRoutes);
router.use("/public/queues", publicQueueRoutes);
router.use("/public/tickets", customerTicketRoutes);
router.use("/queue-execution", queueExecutionRoutes);

router.use("/analytics", analyticsRoutes);
router.use("/notifications", businessNotificationsRouter);
router.use("/public/tickets/:ticketId/notifications", customerNotificationsRouter);

router.use("/customers", customersRoutes);
router.use(
  "/resources",

  createBusinessResourcesRouter({
    authenticate,
    authorizeBusinessOwner,
    resolveBusinessId,
  }),
);
router.use(
  "/realtime",

  realtimeRoutes,
);

export default router;
