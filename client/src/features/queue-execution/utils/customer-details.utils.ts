import type { BusinessTicket } from "../types/queue-execution.types";

export interface CustomerLifecycleEvent {
  id: string;

  title: string;

  description: string;

  timestamp: string;

  type:
    | "joined"
    | "queued"
    | "called"
    | "started"
    | "completed"
    | "skipped"
    | "cancelled";
}

// --------------------------------------------------
// Timestamp validation
// --------------------------------------------------

export const parseCustomerTimestamp = (
  value?: string | null,
): number | null => {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
};

// --------------------------------------------------
// Duration calculation
// --------------------------------------------------

export const calculateDurationSeconds = (
  start?: string | null,
  end?: string | null,
): number | null => {
  const startTime = parseCustomerTimestamp(start);

  const endTime = parseCustomerTimestamp(end);

  if (startTime === null || endTime === null || endTime < startTime) {
    return null;
  }

  return Math.floor((endTime - startTime) / 1000);
};

// --------------------------------------------------
// Actual waiting duration
// --------------------------------------------------

export const getActualWaitingDuration = (
  ticket: BusinessTicket,
): number | null => {
  if (ticket.startedAt) {
    return calculateDurationSeconds(ticket.queuedAt, ticket.startedAt);
  }

  if (ticket.skippedAt) {
    return calculateDurationSeconds(ticket.queuedAt, ticket.skippedAt);
  }

  if (ticket.cancelledAt) {
    return calculateDurationSeconds(ticket.queuedAt, ticket.cancelledAt);
  }

  return null;
};

// --------------------------------------------------
// Actual service duration
// --------------------------------------------------

export const getActualServiceDuration = (
  ticket: BusinessTicket,
): number | null => {
  if (
    ticket.status !== "COMPLETED" ||
    !ticket.startedAt ||
    !ticket.completedAt
  ) {
    return null;
  }

  return calculateDurationSeconds(ticket.startedAt, ticket.completedAt);
};

// --------------------------------------------------
// Time taken to call customer
// --------------------------------------------------

export const getTimeToCall = (ticket: BusinessTicket): number | null => {
  return calculateDurationSeconds(ticket.queuedAt, ticket.calledAt);
};

// --------------------------------------------------
// Human-readable duration
// --------------------------------------------------

export const formatActualDuration = (seconds: number | null): string => {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return "Not available";
  }

  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const remainingSeconds = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  return `${remainingSeconds}s`;
};

// --------------------------------------------------
// Customer lifecycle events
// --------------------------------------------------

export const getCustomerLifecycleEvents = (
  ticket: BusinessTicket,
): CustomerLifecycleEvent[] => {
  const events: CustomerLifecycleEvent[] = [];

  const addEvent = (
    event: Omit<CustomerLifecycleEvent, "timestamp">,
    timestamp?: string | null,
  ) => {
    if (!timestamp || parseCustomerTimestamp(timestamp) === null) {
      return;
    }

    events.push({
      ...event,
      timestamp,
    });
  };

  addEvent(
    {
      id: "joined",

      title: "Ticket created",

      description: "The customer received their queue ticket.",

      type: "joined",
    },
    ticket.joinedAt,
  );

  const joinedTime = parseCustomerTimestamp(ticket.joinedAt);

  const queuedTime = parseCustomerTimestamp(ticket.queuedAt);

  if (queuedTime !== null && joinedTime !== null && queuedTime > joinedTime) {
    addEvent(
      {
        id: "queued",

        title: "Returned to waiting queue",

        description: "The customer entered their current queue position.",

        type: "queued",
      },
      ticket.queuedAt,
    );
  }

  addEvent(
    {
      id: "called",

      title: "Customer called",

      description: "The customer was called for service.",

      type: "called",
    },
    ticket.calledAt,
  );

  addEvent(
    {
      id: "started",

      title: "Service started",

      description: "The business began serving the customer.",

      type: "started",
    },
    ticket.startedAt,
  );

  addEvent(
    {
      id: "completed",

      title: "Service completed",

      description: "The customer's service was completed.",

      type: "completed",
    },
    ticket.completedAt,
  );

  addEvent(
    {
      id: "skipped",

      title: "Customer skipped",

      description: "The customer was removed from the active queue.",

      type: "skipped",
    },
    ticket.skippedAt,
  );

  addEvent(
    {
      id: "cancelled",

      title: "Ticket cancelled",

      description: "The customer's ticket was cancelled.",

      type: "cancelled",
    },
    ticket.cancelledAt,
  );

  return events.sort(
    (first, second) =>
      new Date(first.timestamp).getTime() -
      new Date(second.timestamp).getTime(),
  );
};
