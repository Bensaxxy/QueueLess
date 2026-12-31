export const APP_ROUTES = {
  HOME: "/",

  LOGIN: "/login",

  REGISTER: "/register",

  FORGOT_PASSWORD: "/forgot-password",

  RESET_PASSWORD: "/reset-password",

  CHECK_EMAIL: "/check-email",

  VERIFY_EMAIL: "/verify-email",

  WELCOME: "/welcome",

  BUSINESS_SETUP: "/business/setup",

  BUSINESS_SETUP_SUCCESS: "/business/setup-success",

  DASHBOARD: "/dashboard",

  QUEUES: "/dashboard/queues",

  SERVICES: "/dashboard/services",

  CUSTOMERS: "/dashboard/customers",

  ANALYTICS: "/dashboard/analytics",

  NOTIFICATIONS: "/dashboard/notifications",

  SETTINGS: "/dashboard/settings",

  TEAM: "/dashboard/team",
} as const;

export const ROUTE_PATTERNS = {
  PUBLIC_QUEUE: "/join/:businessSlug/:queueSlug",

  CUSTOMER_TICKET: "/ticket/:ticketId",

  QUEUE_MANAGEMENT: "/dashboard/queues/:queueId/manage",
} as const;

export const DASHBOARD_ROUTE_SEGMENTS = {
  QUEUES: "queues",

  SERVICES: "services",

  CUSTOMERS: "customers",

  ANALYTICS: "analytics",

  SETTINGS: "settings",

  TEAM: "team",

  QUEUE_MANAGEMENT: "queues/:queueId/manage",
} as const;

export const ROUTE_SEARCH_PARAMS = {
  QUEUE_ID: "queueId",

  SERVICE_ID: "serviceId",

  STATUS: "status",

  TAB: "tab",
} as const;
