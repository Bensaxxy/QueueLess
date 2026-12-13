import type { TicketStatus } from "../types/customer-ticket.types";

export const CUSTOMER_TICKET_CONFIG = {
  STORAGE_PREFIX: "queueless:customer-ticket:",

  PENDING_PREFIX: "queueless:pending-join:",

  ACCESS_TOKEN_BYTES: 32,

  ACCESS_TOKEN_HEADER: "X-Ticket-Access-Token",

  POLLING_INTERVAL: 15000,

  REQUEST_TIMEOUT: 30000,
} as const;

export const TICKET_QUERY_KEYS = {
  all: ["customer-tickets"] as const,

  detail: (ticketId: string) => ["customer-tickets", ticketId] as const,
};

export const TICKET_STATUS_CONFIG: Record<
  TicketStatus,
  {
    label: string;
    className: string;
    title: string;
    description: string;
  }
> = {
  WAITING: {
    label: "Waiting",
    className: "bg-blue-50 text-blue-700",
    title: "You're in the queue!",
    description: "Your ticket is active. Please wait for your turn.",
  },

  CALLED: {
    label: "Your turn",
    className: "bg-amber-50 text-amber-700",
    title: "It's your turn!",
    description: "Please proceed to the service area.",
  },

  IN_SERVICE: {
    label: "In service",
    className: "bg-purple-50 text-purple-700",
    title: "You're being served",
    description: "Your service is currently in progress.",
  },

  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700",
    title: "Service completed",
    description: "Thank you for using QueueLess.",
  },

  SKIPPED: {
    label: "Skipped",
    className: "bg-orange-50 text-orange-700",
    title: "Your turn was skipped",
    description: "Please contact the business for assistance.",
  },

  CANCELLED: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600",
    title: "You have left the queue",
    description: "Your ticket is no longer active.",
  },
};

export const TERMINAL_TICKET_STATUSES: TicketStatus[] = [
  "COMPLETED",
  "CANCELLED",
];
