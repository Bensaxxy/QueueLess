export type NotificationCategory = "ticket_lifecycle" | "queue_availability" | "business_operations" | "account_security" | "system";
export interface NotificationItem {
  id: string; type: string; category: NotificationCategory; priority: "low" | "normal" | "high" | "urgent";
  title: string; message: string; metadata: Record<string, string | number | boolean | null>; actionPath: string | null;
  readAt: string | null; archivedAt: string | null; createdAt: string;
}
export interface NotificationListResponse {
  notifications: NotificationItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean };
}
export interface NotificationPreferences {
  recipientType: "business" | "customer";
  channels: { inApp: boolean; email: boolean; push: boolean };
  categories: { ticketLifecycle: boolean; turnApproaching: boolean; queueAvailability: boolean; businessOperations: boolean };
  timezone: string | null; emailAvailable: boolean;
}
