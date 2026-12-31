import { createHash, randomInt } from "node:crypto";
import { Types } from "mongoose";
import webpush, { type PushSubscription } from "web-push";
import { env } from "../../config/env";
import { ApiError } from "../../utils/api-error";
import { sendEmail } from "../email/email.service";
import { Business } from "../businesses/business.model";
import { Queue } from "../queues/queue.model";
import { Ticket } from "../tickets/ticket.model";
import { User } from "../users/user.model";
import { QueueStatus, TicketStatus } from "../../types/enums";
import { calculateQueueEstimation } from "../tickets/estimation/queue-estimation.utils";
import { Notification } from "./notification.model";
import { NotificationOutbox } from "./notification-outbox.model";
import { NotificationDelivery } from "./notification-delivery.model";
import { PushSubscription as PushSubscriptionModel } from "./push-subscription.model";
import {
  NOTIFICATION_CONFIG,
  NOTIFICATION_TYPES,
  type NotificationOutboxEventType,
} from "./notifications.constants";
import {
  createPersistentNotification,
  deactivatePushSubscription,
  getActivePushSubscriptions,
  notificationCategoryForType,
  resolveBusinessNotificationIdentity,
  setPushSubscriptionSuccess,
  type NotificationIdentity,
} from "./notifications.service";

let workerTimer: ReturnType<typeof setInterval> | undefined;
let reconciliationTimer: ReturnType<typeof setInterval> | undefined;
let running = false;
let polling = false;
let reconciliationInFlight: Promise<void> | undefined;

const safeId = (value: unknown): string => String(value ?? "");
const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);
const retryDelay = (attempt: number): number => Math.min(NOTIFICATION_CONFIG.RETRY_MAX_MS, NOTIFICATION_CONFIG.RETRY_BASE_MS * 2 ** Math.max(0, attempt - 1)) + randomInt(0, 5_000);

const recipientIdentity = async (recipientKey: string): Promise<NotificationIdentity | null> => {
  if (recipientKey.startsWith("business:")) {
    try { return await resolveBusinessNotificationIdentity(recipientKey.slice("business:".length)); } catch { return null; }
  }
  if (recipientKey.startsWith("customer:")) {
    const ticketId = recipientKey.slice("customer:".length);
    const ticket = await Ticket.findById(ticketId).select("_id businessId customerEmail").lean();
    if (!ticket) return null;
    return { recipientType: "customer", recipientKey, recipientTicketId: ticket._id, businessId: ticket.businessId, hasEmail: Boolean(ticket.customerEmail) };
  }
  return null;
};

const eventTemplate = (eventType: NotificationOutboxEventType, queueName: string, ticketNumber?: number) => {
  const ref = ticketNumber ? `Ticket #${ticketNumber}` : "A ticket";
  const map: Record<NotificationOutboxEventType, { type: (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES]; title: string; message: string }> = {
    "ticket.created": { type: NOTIFICATION_TYPES.TICKET_JOINED, title: "You joined the queue", message: `${ref} has been added to ${queueName}.` },
    "ticket.called": { type: NOTIFICATION_TYPES.TICKET_CALLED, title: "Your turn is ready", message: `${ref} has been called at ${queueName}.` },
    "ticket.started": { type: NOTIFICATION_TYPES.SERVICE_STARTED, title: "Service started", message: `Service has started for ${ref}.` },
    "ticket.completed": { type: NOTIFICATION_TYPES.SERVICE_COMPLETED, title: "Service completed", message: `${ref} has been completed.` },
    "ticket.skipped": { type: NOTIFICATION_TYPES.TICKET_SKIPPED, title: "Ticket skipped", message: `${ref} was skipped in ${queueName}.` },
    "ticket.requeued": { type: NOTIFICATION_TYPES.TICKET_REQUEUED, title: "Ticket requeued", message: `${ref} was returned to ${queueName}.` },
    "ticket.cancelled": { type: NOTIFICATION_TYPES.TICKET_CANCELLED, title: "Ticket cancelled", message: `${ref} was cancelled.` },
    "queue.paused": { type: NOTIFICATION_TYPES.QUEUE_PAUSED, title: "Queue paused", message: `${queueName} is temporarily paused.` },
    "queue.resumed": { type: NOTIFICATION_TYPES.QUEUE_RESUMED, title: "Queue is open", message: `${queueName} is accepting service again.` },
    "queue.closed": { type: NOTIFICATION_TYPES.QUEUE_CLOSED, title: "Queue closed", message: `${queueName} is closed.` },
    "queue.archived": { type: NOTIFICATION_TYPES.QUEUE_ARCHIVED, title: "Queue archived", message: `${queueName} is no longer available.` },
    "queue.capacity_approaching": { type: NOTIFICATION_TYPES.CAPACITY_APPROACHING, title: "Queue capacity is nearly full", message: `${queueName} is approaching its maximum capacity.` },
    "queue.capacity_reached": { type: NOTIFICATION_TYPES.CAPACITY_REACHED, title: "Queue is full", message: `${queueName} has reached its maximum capacity.` },
  };
  return map[eventType];
};

const deliverOutbox = async (job: { _id: unknown; eventType: NotificationOutboxEventType; businessId: unknown; queueId: unknown; ticketId?: unknown; actorType?: "business" | "customer"; sourceEventId: string }) => {
  const queue = await Queue.findById(job.queueId).select("name").lean();
  if (!queue) return;
  const ticket = job.ticketId ? await Ticket.findById(job.ticketId).select("_id ticketNumber customerEmail accessTokenHash").lean() : null;
  const template = eventTemplate(job.eventType, queue.name, ticket?.ticketNumber);
  const business = await Business.findById(job.businessId).select("ownerId").lean();
  if (business?.ownerId) {
    const identity = await resolveBusinessNotificationIdentity(business.ownerId.toString()).catch(() => null);
    if (identity) await createPersistentNotification({ identity, type: template.type, category: notificationCategoryForType(template.type), priority: job.eventType === "ticket.called" ? "high" : "normal", title: template.title, message: template.message, queueId: safeId(job.queueId), ticketId: safeId(job.ticketId), actionPath: `/dashboard/queues/${safeId(job.queueId)}/manage`, sourceEventId: job.sourceEventId, dedupeKey: `${job.sourceEventId}:business:${identity.recipientKey}` });
  }
  const isCapacityEvent = job.eventType === "queue.capacity_approaching" || job.eventType === "queue.capacity_reached";
  const targetTickets = ticket ? [ticket] : isCapacityEvent ? [] : await Ticket.find({ queueId: new Types.ObjectId(safeId(job.queueId)), status: { $in: [TicketStatus.WAITING, TicketStatus.CALLED, TicketStatus.IN_SERVICE] } }).select("_id ticketNumber customerEmail accessTokenHash").limit(NOTIFICATION_CONFIG.RECONCILIATION_BATCH_SIZE).lean();
  for (const targetTicket of targetTickets) {
    const identity = await recipientIdentity(`customer:${targetTicket._id.toString()}`);
    if (identity) await createPersistentNotification({ identity, type: template.type, category: notificationCategoryForType(template.type), priority: job.eventType === "ticket.called" ? "urgent" : "normal", title: template.title, message: template.message, queueId: safeId(job.queueId), ticketId: targetTicket._id.toString(), actionPath: `/ticket/${targetTicket._id.toString()}`, sourceEventId: job.sourceEventId, dedupeKey: `${job.sourceEventId}:customer:${identity.recipientKey}` });
  }
};

const claimOutbox = () => NotificationOutbox.findOneAndUpdate(
  { $or: [{ status: "pending", nextAttemptAt: { $lte: new Date() } }, { status: "processing", leaseUntil: { $lte: new Date() } }] },
  { $set: { status: "processing", leaseUntil: new Date(Date.now() + NOTIFICATION_CONFIG.WORKER_LEASE_MS) }, $inc: { attemptCount: 1 } },
  { sort: { createdAt: 1 }, new: true },
);

const processOutbox = async (): Promise<void> => {
  for (let index = 0; index < NOTIFICATION_CONFIG.WORKER_BATCH_SIZE; index += 1) {
    const job = await claimOutbox();
    if (!job) break;
    try {
      await deliverOutbox(job);
      await NotificationOutbox.updateOne({ _id: job._id, status: "processing" }, { $set: { status: "processed", processedAt: new Date(), leaseUntil: null, failureCode: null } });
    } catch (error) {
      const attempts = job.attemptCount;
      await NotificationOutbox.updateOne({ _id: job._id, status: "processing" }, { $set: { status: attempts >= NOTIFICATION_CONFIG.MAX_DELIVERY_ATTEMPTS ? "failed" : "pending", nextAttemptAt: new Date(Date.now() + retryDelay(attempts)), leaseUntil: null, failureCode: error instanceof Error ? error.name.slice(0, 100) : "processing_error" } });
      console.error("Notification outbox processing failed", error);
    }
  }
};

const claimDelivery = () => NotificationDelivery.findOneAndUpdate(
  { $or: [{ status: "pending", nextAttemptAt: { $lte: new Date() } }, { status: "processing", leaseUntil: { $lte: new Date() } }] },
  { $set: { status: "processing", leaseUntil: new Date(Date.now() + NOTIFICATION_CONFIG.WORKER_LEASE_MS), lastAttemptAt: new Date() }, $inc: { attemptCount: 1 } },
  { sort: { createdAt: 1 }, new: true },
);

const sendPush = async (identity: NotificationIdentity, notification: { _id: unknown; title: string; message: string; actionPath?: string; type: string }) => {
  if (!env.WEB_PUSH_ENABLED) return "skipped" as const;
  webpush.setVapidDetails(env.WEB_PUSH_VAPID_SUBJECT, env.WEB_PUSH_VAPID_PUBLIC_KEY, env.WEB_PUSH_VAPID_PRIVATE_KEY);
  const subscriptions = await getActivePushSubscriptions(identity.recipientKey);
  if (!subscriptions.length) return "skipped" as const;
  const payload = JSON.stringify({ id: safeId(notification._id), title: notification.title, body: notification.message, path: notification.actionPath ?? "/", type: notification.type });
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification({ endpoint: subscription.endpoint, keys: subscription.keys } as PushSubscription, payload, { TTL: 3600 });
      await setPushSubscriptionSuccess(subscription._id);
    } catch (error) {
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) await deactivatePushSubscription(subscription._id);
      else throw error;
    }
  }
  return "sent" as const;
};

const processDelivery = async (): Promise<void> => {
  for (let index = 0; index < NOTIFICATION_CONFIG.WORKER_BATCH_SIZE; index += 1) {
    const job = await claimDelivery();
    if (!job) break;
    try {
      const notification = await Notification.findById(job.notificationId).lean();
      const identity = await recipientIdentity(job.recipientKey);
      if (!notification || !identity) {
        await NotificationDelivery.updateOne({ _id: job._id }, { $set: { status: "cancelled", leaseUntil: null, failureCode: "recipient_unavailable" } });
        continue;
      }
      let providerMessageId: string | null = null;
      let result: "sent" | "skipped" = "sent";
      if (job.channel === "email") {
        const address = identity.recipientType === "business"
          ? (await User.findById(identity.recipientUserId).select("email").lean())?.email
          : (await Ticket.findById(identity.recipientTicketId).select("customerEmail").lean())?.customerEmail;
        if (!address) result = "skipped";
        else {
          const content = `${notification.title}\n\n${notification.message}${notification.actionPath ? `\n\nOpen QueueLess: ${env.CLIENT_URL}${notification.actionPath}` : ""}`;
          const sent = await sendEmail({ to: address, subject: notification.title, text: content, html: `<h2>${escapeHtml(notification.title)}</h2><p>${escapeHtml(notification.message)}</p>${notification.actionPath ? `<p><a href="${escapeHtml(new URL(notification.actionPath, env.CLIENT_URL).toString())}">Open QueueLess</a></p>` : ""}` });
          providerMessageId = sent.messageId;
        }
      } else result = await sendPush(identity, notification);
      await NotificationDelivery.updateOne({ _id: job._id, status: "processing" }, { $set: { status: result, sentAt: result === "sent" ? new Date() : null, providerMessageId, leaseUntil: null, failureCode: null } });
    } catch (error) {
      const attempts = job.attemptCount;
      await NotificationDelivery.updateOne({ _id: job._id, status: "processing" }, { $set: { status: attempts >= NOTIFICATION_CONFIG.MAX_DELIVERY_ATTEMPTS ? "failed" : "pending", nextAttemptAt: new Date(Date.now() + retryDelay(attempts)), leaseUntil: null, failureCode: error instanceof Error ? error.name.slice(0, 100) : "delivery_error" } });
      console.error("Notification delivery failed", error);
    }
  }
};

export const registerPushSubscription = async (identity: NotificationIdentity, input: { endpoint: string; expirationTime?: number | null; keys: { p256dh: string; auth: string } }) => {
  if (!env.WEB_PUSH_ENABLED) throw new ApiError(400, "Web Push is not enabled on this server.");
  let endpoint: URL;
  try { endpoint = new URL(input.endpoint); } catch { throw new ApiError(400, "Invalid push endpoint."); }
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.port) throw new ApiError(400, "Push endpoint must be an HTTPS browser service URL.");
  const hostname = endpoint.hostname.toLowerCase();
  const allowed = ["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com", "push.services.mozilla.com"];
  if (!allowed.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) throw new ApiError(400, "Push service domain is not supported.");
  const endpointHash = createHash("sha256").update(input.endpoint).digest("hex");
  await PushSubscriptionModel.deleteMany({ endpointHash, recipientKey: { $ne: identity.recipientKey } });
  await PushSubscriptionModel.updateOne(
    { recipientKey: identity.recipientKey, endpointHash },
    { $set: { endpoint: input.endpoint, keys: input.keys, expirationTime: input.expirationTime ? new Date(input.expirationTime) : null, isActive: true, businessId: identity.businessId, recipientType: identity.recipientType, ...(identity.recipientUserId ? { recipientUserId: identity.recipientUserId } : {}), ...(identity.recipientTicketId ? { recipientTicketId: identity.recipientTicketId } : {}) } },
    { upsert: true, runValidators: true },
  );
  return { enabled: true };
};

const reconcileTurnApproaching = async (): Promise<void> => {
  const queues = await Queue.find({ status: QueueStatus.OPEN, isArchived: { $ne: true }, isActive: { $ne: false } }).select("_id businessId name").limit(NOTIFICATION_CONFIG.RECONCILIATION_BATCH_SIZE).lean();
  for (const queue of queues) {
    const tickets = await Ticket.find({ queueId: queue._id, status: { $in: [TicketStatus.WAITING, TicketStatus.CALLED, TicketStatus.IN_SERVICE] } }).sort({ queuedAt: 1, ticketNumber: 1 }).limit(100).select("_id ticketNumber status queuedAt calledAt startedAt estimatedServiceDuration customerEmail accessTokenHash").lean();
    if (!tickets.length) continue;
    const activeTickets = tickets.map((item) => ({
      id: item._id.toString(), ticketNumber: item.ticketNumber,
      status: item.status as never, estimatedServiceDuration: item.estimatedServiceDuration ?? 5,
      queuedAt: item.queuedAt ?? new Date(), calledAt: item.calledAt, startedAt: item.startedAt,
    }));
    for (const ticket of tickets) {
      const estimation = calculateQueueEstimation({
        ticketId: ticket._id.toString(), ticketStatus: ticket.status as never,
        queueStatus: QueueStatus.OPEN, isQueueActive: true, isBusinessActive: true,
        tickets: activeTickets, calculatedAt: new Date(),
      });
      if (!estimation.isEstimateAvailable || (estimation.peopleAhead ?? Infinity) > NOTIFICATION_CONFIG.TURN_APPROACHING_AHEAD_LIMIT) continue;
      const identity = await recipientIdentity(`customer:${ticket._id.toString()}`);
      if (!identity) continue;
      const type = NOTIFICATION_TYPES.TURN_APPROACHING;
      const attemptId = ticket.queuedAt?.toISOString() ?? ticket._id.toString();
      await createPersistentNotification({ identity, type, category: "ticket_lifecycle", priority: "high", title: "Your turn is approaching", message: `There are about ${estimation.peopleAhead ?? 0} customers ahead of you at ${queue.name}.`, queueId: queue._id.toString(), ticketId: ticket._id.toString(), actionPath: `/ticket/${ticket._id.toString()}`, sourceEventId: `${ticket._id}:${attemptId}`, dedupeKey: `turn:${ticket._id}:${attemptId}` });
    }
  }
};

const poll = async (): Promise<void> => {
  if (!running || polling) return;
  polling = true;
  try { await processOutbox(); await processDelivery(); } catch (error) { console.error("Notification worker poll failed", error); } finally { polling = false; }
};

export const startNotificationWorker = (): void => {
  if (workerTimer) return;
  running = true;
  workerTimer = setInterval(() => { void poll(); }, NOTIFICATION_CONFIG.WORKER_INTERVAL_MS);
  workerTimer.unref?.();
  void poll();
  reconciliationTimer = setInterval(() => {
    if (!running || reconciliationInFlight) return;
    const task = reconcileTurnApproaching().catch((error) => console.error("Turn notification reconciliation failed", error)).finally(() => {
      if (reconciliationInFlight === task) reconciliationInFlight = undefined;
    });
    reconciliationInFlight = task;
  }, NOTIFICATION_CONFIG.RECONCILIATION_INTERVAL_MS);
  reconciliationTimer.unref?.();
};

export const stopNotificationWorker = async (): Promise<void> => {
  running = false;
  if (workerTimer) clearInterval(workerTimer);
  if (reconciliationTimer) clearInterval(reconciliationTimer);
  workerTimer = undefined;
  reconciliationTimer = undefined;
  while (polling) await new Promise((resolve) => setTimeout(resolve, 25));
  await reconciliationInFlight;
};
