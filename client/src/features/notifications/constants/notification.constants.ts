export const NOTIFICATION_QUERY_KEYS = {
  all: ["notifications"] as const,
  business: (businessId: string) => ["notifications", "business", businessId] as const,
  businessList: (businessId: string, params: object) => ["notifications", "business", businessId, "list", params] as const,
  businessUnread: (businessId: string) => ["notifications", "business", businessId, "unread"] as const,
  businessPreferences: (businessId: string) => ["notifications", "business", businessId, "preferences"] as const,
  customer: (ticketId: string) => ["notifications", "customer", ticketId] as const,
  customerList: (ticketId: string, params: object) => ["notifications", "customer", ticketId, "list", params] as const,
  customerUnread: (ticketId: string) => ["notifications", "customer", ticketId, "unread"] as const,
  customerPreferences: (ticketId: string) => ["notifications", "customer", ticketId, "preferences"] as const,
};
