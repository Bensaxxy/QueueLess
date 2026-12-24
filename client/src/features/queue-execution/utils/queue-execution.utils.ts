import { isAxiosError } from "axios";

import {
  ACTIVE_EXECUTION_TICKET_STATUSES,
  FINAL_EXECUTION_TICKET_STATUSES,
  SERVING_EXECUTION_TICKET_STATUSES,
  EXECUTION_ERROR_CODES,
  QUEUE_EXECUTION_CONFIG,
} from "../constants/queue-execution.constants";

import type {
  BusinessTicket,
  QueueExecutionAction,
  QueueExecutionActionInput,
  TicketStatus,
} from "../types/queue-execution.types";

// --------------------------------------------------
// Resource ID validation
// --------------------------------------------------

export const isValidResourceId = (value: string): boolean => {
  return /^[a-fA-F0-9]{24}$/.test(value);
};

// --------------------------------------------------
// Request identifier generation
// --------------------------------------------------

export const generateExecutionRequestId = (): string => {
  const browserCrypto = globalThis.crypto;

  if (!browserCrypto) {
    throw new Error("Secure request identifier generation is unavailable.");
  }

  if (typeof browserCrypto.randomUUID === "function") {
    return browserCrypto.randomUUID();
  }

  const bytes = browserCrypto.getRandomValues(new Uint8Array(16));

  bytes[6] = (bytes[6] & 0x0f) | 0x40;

  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(
    bytes,

    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");

  return [
    hex.slice(0, 8),

    hex.slice(8, 12),

    hex.slice(12, 16),

    hex.slice(16, 20),

    hex.slice(20, 32),
  ].join("-");
};

// --------------------------------------------------
// Create execution input
// --------------------------------------------------

export const createExecutionActionInput = (
  expectedRevision: number,
): QueueExecutionActionInput => {
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
    throw new Error(
      "The queue revision is invalid. Refresh the queue before continuing.",
    );
  }

  return {
    requestId: generateExecutionRequestId(),

    expectedRevision,
  };
};

// --------------------------------------------------
// Ticket status helpers
// --------------------------------------------------

export const isActiveTicket = (status: TicketStatus): boolean => {
  return ACTIVE_EXECUTION_TICKET_STATUSES.includes(status);
};

export const isServingTicket = (status: TicketStatus): boolean => {
  return SERVING_EXECUTION_TICKET_STATUSES.includes(status);
};

export const isFinalTicket = (status: TicketStatus): boolean => {
  return FINAL_EXECUTION_TICKET_STATUSES.includes(status);
};

// --------------------------------------------------
// Ticket action permission
// --------------------------------------------------

export const canExecuteTicketAction = (
  ticket: BusinessTicket,

  action: QueueExecutionAction,
): boolean => {
  switch (action) {
    case "CALL_NEXT":
      return ticket.actions.canCall;

    case "START_SERVICE":
      return ticket.actions.canStart;

    case "COMPLETE_SERVICE":
      return ticket.actions.canComplete;

    case "SKIP_CUSTOMER":
      return ticket.actions.canSkip;

    case "CANCEL_TICKET":
      return ticket.actions.canCancel;

    case "REQUEUE_CUSTOMER":
      return ticket.actions.canRequeue;

    default:
      return false;
  }
};

// --------------------------------------------------
// Elapsed time
// --------------------------------------------------

export const getElapsedSeconds = (
  startedAt: string | null,

  endedAt?: string | null,

  now = Date.now(),
): number | null => {
  if (!startedAt) {
    return null;
  }

  const start = new Date(startedAt).getTime();

  const end = endedAt ? new Date(endedAt).getTime() : now;

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return null;
  }

  return Math.max(
    0,

    Math.floor((end - start) / 1000),
  );
};

// --------------------------------------------------
// Format elapsed timer
// --------------------------------------------------

export const formatElapsedTime = (totalSeconds: number | null): string => {
  if (totalSeconds === null || !Number.isFinite(totalSeconds)) {
    return "—";
  }

  const seconds = Math.max(
    0,

    Math.floor(totalSeconds),
  );

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const remainingSeconds = seconds % 60;

  const formattedMinutes = String(minutes).padStart(
    2,

    "0",
  );

  const formattedSeconds = String(remainingSeconds).padStart(2, "0");

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${formattedMinutes}:${formattedSeconds}`;
  }

  return `${formattedMinutes}:${formattedSeconds}`;
};

// --------------------------------------------------
// Format duration
// --------------------------------------------------

export const formatDuration = (totalMinutes: number | null): string => {
  if (totalMinutes === null || !Number.isFinite(totalMinutes)) {
    return "—";
  }

  const minutes = Math.max(
    0,

    Math.ceil(totalMinutes),
  );

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);

  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
};

// --------------------------------------------------
// Format date and time
// --------------------------------------------------

export const formatExecutionDateTime = (
  value: string | null,

  timezone?: string,
): string => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "—";
  }

  const options: Intl.DateTimeFormatOptions = {
    month: "short",

    day: "numeric",

    year: "numeric",

    hour: "numeric",

    minute: "2-digit",
  };

  try {
    return new Intl.DateTimeFormat(
      undefined,

      {
        ...options,

        timeZone: timezone,
      },
    ).format(date);
  } catch {
    return new Intl.DateTimeFormat(
      undefined,

      options,
    ).format(date);
  }
};

// --------------------------------------------------
// Customer initials
// --------------------------------------------------

export const getCustomerInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "?";
  }

  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
  }

  return (
    Array.from(words[0])[0] + Array.from(words[words.length - 1])[0]
  ).toUpperCase();
};

// --------------------------------------------------
// Capacity percentage
// --------------------------------------------------

export const getCapacityPercentage = (
  activeTicketCount: number,

  maxCapacity: number | null,
): number | null => {
  if (
    maxCapacity === null ||
    maxCapacity <= 0 ||
    !Number.isFinite(maxCapacity) ||
    !Number.isFinite(activeTicketCount)
  ) {
    return null;
  }

  return Math.min(
    100,

    Math.max(
      0,

      Math.round((activeTicketCount / maxCapacity) * 100),
    ),
  );
};

// --------------------------------------------------
// API error status
// --------------------------------------------------

export const getExecutionErrorStatus = (error: unknown): number | undefined => {
  if (!isAxiosError(error)) {
    return undefined;
  }

  return error.response?.status;
};

// --------------------------------------------------
// API error code
// --------------------------------------------------

export const getExecutionErrorCode = (error: unknown): string | undefined => {
  if (!isAxiosError(error)) {
    return undefined;
  }

  const data = error.response?.data as
    | {
        code?: unknown;
      }
    | undefined;

  return typeof data?.code === "string" ? data.code : undefined;
};

// --------------------------------------------------
// Permanent query errors
// --------------------------------------------------

export const isPermanentExecutionError = (error: unknown): boolean => {
  const status = getExecutionErrorStatus(error);

  return status !== undefined && [400, 401, 403, 404, 422].includes(status);
};

// --------------------------------------------------
// Stale execution request
// --------------------------------------------------

export const isStaleExecutionError = (error: unknown): boolean => {
  return (
    getExecutionErrorCode(error) ===
    EXECUTION_ERROR_CODES.STALE_EXECUTION_REQUEST
  );
};

// --------------------------------------------------
// Queue data freshness
// --------------------------------------------------

export const isExecutionDataStale = (
  dataUpdatedAt: number,

  now = Date.now(),
): boolean => {
  if (dataUpdatedAt <= 0) {
    return true;
  }

  return now - dataUpdatedAt > QUEUE_EXECUTION_CONFIG.STALE_THRESHOLD;
};
