import { z } from "zod";

import { CUSTOMER_TICKET_CONFIG } from "../constants/customer-ticket.constants";

import type {
  StoredTicket,
  PendingJoinRequest,
  JoinQueueDetails,
} from "../types/customer-ticket.types";

const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);

const storedTicketSchema = z.object({
  ticketId: z.string().regex(/^[a-f0-9]{24}$/),
  ticketCode: z.string(),
  accessToken: tokenSchema,
  businessSlug: z.string(),
  queueSlug: z.string(),
  createdAt: z.string(),
});

const pendingRequestSchema = z.object({
  businessSlug: z.string(),
  queueSlug: z.string(),
  accessToken: tokenSchema,
  createdAt: z.string(),

  payload: z.object({
    customerName: z.string(),
    customerEmail: z.string().optional(),
    customerPhone: z.string().optional(),
    emailNotifications: z.boolean().default(false),
    serviceId: z.string(),
    requestId: z.string().uuid(),
  }),
});

const getTicketKey = (ticketId: string): string => {
  return `${CUSTOMER_TICKET_CONFIG.STORAGE_PREFIX}${ticketId}`;
};

const getPendingKey = (businessSlug: string, queueSlug: string): string => {
  return `${CUSTOMER_TICKET_CONFIG.PENDING_PREFIX}${businessSlug}:${queueSlug}`;
};

export const generateTicketAccessToken = (): string => {
  const bytes = new Uint8Array(CUSTOMER_TICKET_CONFIG.ACCESS_TOKEN_BYTES);

  window.crypto.getRandomValues(bytes);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export const generateRequestId = (): string => {
  if (typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);

  window.crypto.getRandomValues(bytes);

  // Set UUID version 4.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;

  // Set RFC UUID variant.
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
};

export const saveCustomerTicket = (ticket: StoredTicket): void => {
  localStorage.setItem(getTicketKey(ticket.ticketId), JSON.stringify(ticket));
};

export const getStoredCustomerTicket = (
  ticketId: string,
): StoredTicket | null => {
  try {
    const raw = localStorage.getItem(getTicketKey(ticketId));

    if (!raw) {
      return null;
    }

    const result = storedTicketSchema.safeParse(JSON.parse(raw));

    if (!result.success || result.data.ticketId !== ticketId) {
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
};

export const getStoredCustomerTickets = (): StoredTicket[] => {
  const tickets: StoredTicket[] = [];

  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);

      if (!key?.startsWith(CUSTOMER_TICKET_CONFIG.STORAGE_PREFIX)) {
        continue;
      }

      const ticketId = key.slice(CUSTOMER_TICKET_CONFIG.STORAGE_PREFIX.length);

      const ticket = getStoredCustomerTicket(ticketId);

      if (ticket) {
        tickets.push(ticket);
      }
    }
  } catch {
    return tickets;
  }

  return tickets.sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  );
};

export const getLatestQueueTicket = (
  businessSlug: string,
  queueSlug: string,
): StoredTicket | null => {
  return (
    getStoredCustomerTickets().find(
      (ticket) =>
        ticket.businessSlug === businessSlug && ticket.queueSlug === queueSlug,
    ) ?? null
  );
};

export const removeStoredCustomerTicket = (ticketId: string): void => {
  localStorage.removeItem(getTicketKey(ticketId));
};

export const getPendingJoinRequest = (
  businessSlug: string,
  queueSlug: string,
): PendingJoinRequest | null => {
  try {
    const raw = sessionStorage.getItem(getPendingKey(businessSlug, queueSlug));

    if (!raw) {
      return null;
    }

    const result = pendingRequestSchema.safeParse(JSON.parse(raw));

    if (
      !result.success ||
      result.data.businessSlug !== businessSlug ||
      result.data.queueSlug !== queueSlug
    ) {
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
};

export const prepareJoinRequest = (
  businessSlug: string,
  queueSlug: string,
  details: JoinQueueDetails,
): PendingJoinRequest => {
  const existing = getPendingJoinRequest(businessSlug, queueSlug);

  if (existing) {
    const previousDetails: JoinQueueDetails = {
      customerName: existing.payload.customerName,

      customerEmail: existing.payload.customerEmail,

      customerPhone: existing.payload.customerPhone,

      emailNotifications: existing.payload.emailNotifications,

      serviceId: existing.payload.serviceId,
    };

    const sameDetails =
      JSON.stringify(previousDetails) === JSON.stringify(details);

    if (!sameDetails) {
      throw new Error(
        "An earlier joining request is unresolved. Retry that request before changing your details.",
      );
    }

    return existing;
  }

  // Check that browser storage is available
  // before creating a server-side ticket.

  const probeKey = "queueless:storage-probe";

  localStorage.setItem(probeKey, "1");
  localStorage.removeItem(probeKey);

  const request: PendingJoinRequest = {
    businessSlug,
    queueSlug,

    accessToken: generateTicketAccessToken(),

    payload: {
      ...details,
      requestId: generateRequestId(),
    },

    createdAt: new Date().toISOString(),
  };

  sessionStorage.setItem(
    getPendingKey(businessSlug, queueSlug),
    JSON.stringify(request),
  );

  return request;
};

export const clearPendingJoinRequest = (
  businessSlug: string,
  queueSlug: string,
): void => {
  sessionStorage.removeItem(getPendingKey(businessSlug, queueSlug));
};
