import type { Request, Response } from "express";
import { z } from "zod";
import { ApiError } from "../../utils/api-error";
import { ApiResponse } from "../../utils/api-response";
import { asyncHandler } from "../../utils/async-handler";
import { CUSTOMER_TICKET_CONFIG } from "../tickets/customer/customer-ticket.constants";
import { ticketAccessTokenSchema } from "../tickets/ticket.validation";
import {
  archiveNotification,
  countUnreadNotifications,
  getNotificationPreferences,
  listNotifications,
  markAllNotificationsRead,
  removePushSubscription,
  resolveBusinessNotificationIdentity,
  resolveCustomerNotificationIdentity,
  setNotificationReadState,
  updateNotificationPreferences,
} from "./notifications.service";
import { registerPushSubscription } from "./notifications.worker";
import { NOTIFICATION_CATEGORIES } from "./notifications.constants";

const listSchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["all", "unread", "read", "archived"]).default("all"),
  category: z.enum(NOTIFICATION_CATEGORIES).optional(),
});
const idSchema = z.string().regex(/^[a-f\d]{24}$/i);
const preferenceSchema = z.object({
  channels: z.object({ inApp: z.boolean().optional(), email: z.boolean().optional(), push: z.boolean().optional() }).optional(),
  categories: z.object({ ticketLifecycle: z.boolean().optional(), turnApproaching: z.boolean().optional(), queueAvailability: z.boolean().optional(), businessOperations: z.boolean().optional() }).optional(),
  timezone: z.string().max(100).optional(),
}).strict();
const subscriptionSchema = z.object({
  endpoint: z.string().url().max(4096),
  expirationTime: z.number().int().positive().nullable().optional(),
  keys: z.object({ p256dh: z.string().min(8).max(512), auth: z.string().min(8).max(256) }).strict(),
}).strict();

const businessIdentity = (req: Request) => {
  const userId = req.user?.userId;
  if (!userId) throw new ApiError(401, "Authentication required.");
  return resolveBusinessNotificationIdentity(userId);
};
const customerIdentity = (req: Request) => {
  const ticketId = idSchema.parse(req.params.ticketId);
  const token = req.get(CUSTOMER_TICKET_CONFIG.ACCESS_TOKEN_HEADER);
  if (!token) throw new ApiError(401, "Ticket access credential required.");
  return resolveCustomerNotificationIdentity(ticketId, ticketAccessTokenSchema.parse(token));
};
const send = (res: Response, message: string, data: unknown) => res.status(200).json(new ApiResponse(200, message, data));

export const businessNotificationsController = {
  list: asyncHandler(async (req, res) => send(res, "Notifications retrieved.", await listNotifications(await businessIdentity(req), listSchema.parse(req.query)))),
  unread: asyncHandler(async (req, res) => send(res, "Unread count retrieved.", { count: await countUnreadNotifications(await businessIdentity(req)) })),
  read: asyncHandler(async (req, res) => send(res, "Notification updated.", await setNotificationReadState(await businessIdentity(req), idSchema.parse(req.params.notificationId), req.method === "POST"))),
  readAll: asyncHandler(async (req, res) => send(res, "Notifications marked as read.", { updated: await markAllNotificationsRead(await businessIdentity(req)) })),
  archive: asyncHandler(async (req, res) => send(res, "Notification archived.", await archiveNotification(await businessIdentity(req), idSchema.parse(req.params.notificationId)))),
  preferences: asyncHandler(async (req, res) => send(res, "Notification preferences retrieved.", await getNotificationPreferences(await businessIdentity(req)))),
  updatePreferences: asyncHandler(async (req, res) => send(res, "Notification preferences updated.", await updateNotificationPreferences(await businessIdentity(req), preferenceSchema.parse(req.body)))),
  subscribe: asyncHandler(async (req, res) => send(res, "Push subscription saved.", await registerPushSubscription(await businessIdentity(req), subscriptionSchema.parse(req.body)))),
  unsubscribe: asyncHandler(async (req, res) => {
    const identity = await businessIdentity(req);
    const endpointHash = z.string().regex(/^[a-f\d]{64}$/i).parse(req.body?.endpointHash);
    await removePushSubscription(identity, endpointHash);
    send(res, "Push subscription removed.", { removed: true });
  }),
};

export const customerNotificationsController = {
  list: asyncHandler(async (req, res) => send(res, "Notifications retrieved.", await listNotifications(await customerIdentity(req), listSchema.parse(req.query)))),
  unread: asyncHandler(async (req, res) => send(res, "Unread count retrieved.", { count: await countUnreadNotifications(await customerIdentity(req)) })),
  read: asyncHandler(async (req, res) => send(res, "Notification updated.", await setNotificationReadState(await customerIdentity(req), idSchema.parse(req.params.notificationId), req.method === "POST"))),
  readAll: asyncHandler(async (req, res) => send(res, "Notifications marked as read.", { updated: await markAllNotificationsRead(await customerIdentity(req)) })),
  archive: asyncHandler(async (req, res) => send(res, "Notification archived.", await archiveNotification(await customerIdentity(req), idSchema.parse(req.params.notificationId)))),
  preferences: asyncHandler(async (req, res) => send(res, "Notification preferences retrieved.", await getNotificationPreferences(await customerIdentity(req)))),
  updatePreferences: asyncHandler(async (req, res) => send(res, "Notification preferences updated.", await updateNotificationPreferences(await customerIdentity(req), preferenceSchema.parse(req.body)))),
  subscribe: asyncHandler(async (req, res) => send(res, "Push subscription saved.", await registerPushSubscription(await customerIdentity(req), subscriptionSchema.parse(req.body)))),
  unsubscribe: asyncHandler(async (req, res) => {
    const identity = await customerIdentity(req);
    const endpointHash = z.string().regex(/^[a-f\d]{64}$/i).parse(req.body?.endpointHash);
    await removePushSubscription(identity, endpointHash);
    send(res, "Push subscription removed.", { removed: true });
  }),
};
