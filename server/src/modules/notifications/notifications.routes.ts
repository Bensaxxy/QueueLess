import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { UserRole } from "../../types/enums";
import { businessNotificationsController, customerNotificationsController } from "./notifications.controller";

const businessRouter = Router();
businessRouter.use(authenticate, authorize(UserRole.BUSINESS_OWNER));
businessRouter.use((_req, res, next) => { res.setHeader("Cache-Control", "private, no-store"); next(); });
businessRouter.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));
businessRouter.get("/", businessNotificationsController.list);
businessRouter.get("/unread-count", businessNotificationsController.unread);
businessRouter.post("/:notificationId/read", businessNotificationsController.read);
businessRouter.delete("/:notificationId/read", businessNotificationsController.read);
businessRouter.post("/read-all", businessNotificationsController.readAll);
businessRouter.post("/:notificationId/archive", businessNotificationsController.archive);
businessRouter.get("/preferences", businessNotificationsController.preferences);
businessRouter.patch("/preferences", businessNotificationsController.updatePreferences);
businessRouter.post("/push-subscriptions", businessNotificationsController.subscribe);
businessRouter.delete("/push-subscriptions", businessNotificationsController.unsubscribe);

const customerRouter = Router({ mergeParams: true });
customerRouter.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: "draft-7", legacyHeaders: false }));
customerRouter.use((_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });
customerRouter.get("/", customerNotificationsController.list);
customerRouter.get("/unread-count", customerNotificationsController.unread);
customerRouter.post("/:notificationId/read", customerNotificationsController.read);
customerRouter.delete("/:notificationId/read", customerNotificationsController.read);
customerRouter.post("/read-all", customerNotificationsController.readAll);
customerRouter.post("/:notificationId/archive", customerNotificationsController.archive);
customerRouter.get("/preferences", customerNotificationsController.preferences);
customerRouter.patch("/preferences", customerNotificationsController.updatePreferences);
customerRouter.post("/push-subscriptions", customerNotificationsController.subscribe);
customerRouter.delete("/push-subscriptions", customerNotificationsController.unsubscribe);

export { businessRouter as businessNotificationsRouter, customerRouter as customerNotificationsRouter };
