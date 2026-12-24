import { Router } from "express";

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

router.use(
  "/analytics",
  analyticsRoutes,
);
export default router;
