export const NOTIFICATION_RECIPIENT_TYPES = ["business", "customer"] as const;
export const NOTIFICATION_CATEGORIES = [
  "ticket_lifecycle",
  "queue_availability",
  "business_operations",
  "account_security",
  "system",
] as const;
export const NOTIFICATION_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export const NOTIFICATION_CHANNELS = ["email", "push"] as const;

export const NOTIFICATION_TYPES = {
  TICKET_JOINED: "ticket.joined",
  TURN_APPROACHING: "ticket.turn_approaching",
  TICKET_CALLED: "ticket.called",
  SERVICE_STARTED: "ticket.service_started",
  SERVICE_COMPLETED: "ticket.service_completed",
  TICKET_SKIPPED: "ticket.skipped",
  TICKET_REQUEUED: "ticket.requeued",
  TICKET_CANCELLED: "ticket.cancelled",
  QUEUE_PAUSED: "queue.paused",
  QUEUE_RESUMED: "queue.resumed",
  QUEUE_CLOSED: "queue.closed",
  QUEUE_ARCHIVED: "queue.archived",
  CUSTOMER_CANCELLED: "business.customer_cancelled",
  TEAM_MEMBER_JOINED: "team.member_joined",
  TEAM_MEMBER_UPDATED: "team.member_updated",
  CAPACITY_APPROACHING: "queue.capacity_approaching",
  CAPACITY_REACHED: "queue.capacity_reached",
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];
export type NotificationRecipientType = (typeof NOTIFICATION_RECIPIENT_TYPES)[number];
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];
export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number];
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  RETENTION_DAYS: 180,
  OUTBOX_RETENTION_DAYS: 30,
  DELIVERY_RETENTION_DAYS: 30,
  WORKER_INTERVAL_MS: 2_000,
  WORKER_BATCH_SIZE: 25,
  WORKER_LEASE_MS: 60_000,
  MAX_DELIVERY_ATTEMPTS: 6,
  RETRY_BASE_MS: 15_000,
  RETRY_MAX_MS: 6 * 60 * 60 * 1_000,
  RECONCILIATION_INTERVAL_MS: 60_000,
  RECONCILIATION_BATCH_SIZE: 100,
  TURN_APPROACHING_AHEAD_LIMIT: 3,
  TURN_APPROACHING_COOLDOWN_MS: 5 * 60 * 1_000,
  MAX_TITLE_LENGTH: 120,
  MAX_MESSAGE_LENGTH: 500,
  MAX_PUSH_SUBSCRIPTION_LENGTH: 4_096,
} as const;

export const DEFAULT_NOTIFICATION_PREFERENCES = {
  channels: {
    inApp: true,
    email: false,
    push: false,
  },
  categories: {
    ticketLifecycle: true,
    turnApproaching: true,
    queueAvailability: true,
    businessOperations: true,
  },
} as const;

export const NOTIFICATION_OUTBOX_EVENT_TYPES = [
  "ticket.created",
  "ticket.called",
  "ticket.started",
  "ticket.completed",
  "ticket.skipped",
  "ticket.requeued",
  "ticket.cancelled",
  "queue.paused",
  "queue.resumed",
  "queue.closed",
  "queue.archived",
  "queue.capacity_approaching",
  "queue.capacity_reached",
] as const;

export type NotificationOutboxEventType = (typeof NOTIFICATION_OUTBOX_EVENT_TYPES)[number];
