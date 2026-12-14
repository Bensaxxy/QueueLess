
import type {
  QueueEstimationReason,
} from "../types/customer-ticket.types";

export const formatEstimatedWait = (
  minutes: number | null
): string => {
  if (
    minutes === null ||
    !Number.isFinite(minutes) ||
    minutes < 0
  ) {
    return "Unavailable";
  }

  const roundedMinutes = Math.ceil(minutes);

  if (roundedMinutes === 0) {
    return "Soon";
  }

  if (roundedMinutes < 60) {
    return `${roundedMinutes} min`;
  }

  const hours = Math.floor(
    roundedMinutes / 60
  );

  const remainingMinutes =
    roundedMinutes % 60;

  const hourLabel =
    hours === 1 ? "hr" : "hrs";

  if (remainingMinutes === 0) {
    return `${hours} ${hourLabel}`;
  }

  return `${hours} ${hourLabel} ${remainingMinutes} min`;
};

export const formatQueuePosition = (
  position: number | null
): string => {
  if (
    position === null ||
    !Number.isInteger(position) ||
    position < 1
  ) {
    return "Unavailable";
  }

  const lastTwoDigits = position % 100;

  if (
    lastTwoDigits >= 11 &&
    lastTwoDigits <= 13
  ) {
    return `${position}th`;
  }

  switch (position % 10) {
    case 1:
      return `${position}st`;

    case 2:
      return `${position}nd`;

    case 3:
      return `${position}rd`;

    default:
      return `${position}th`;
  }
};

export const formatEstimatedStartTime = (
  value: string | null,
  timezone: string
): string | null => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  try {
    return new Intl.DateTimeFormat(
      undefined,
      {
        hour: "numeric",
        minute: "2-digit",
        month: "short",
        day: "numeric",
        timeZone: timezone,
      }
    ).format(date);
  } catch {
    return new Intl.DateTimeFormat(
      undefined,
      {
        hour: "numeric",
        minute: "2-digit",
        month: "short",
        day: "numeric",
      }
    ).format(date);
  }
};

export interface EstimationNotice {
  title: string;
  description: string;
  variant: "info" | "warning" | "neutral";
}

export const getEstimationNotice = (
  reason: QueueEstimationReason
): EstimationNotice | null => {
  switch (reason) {
    case "AVAILABLE":
      return null;

    case "QUEUE_PAUSED":
      return {
        title: "Queue temporarily paused",

        description:
          "Your place in the queue is محفوظ.".replace(
            "محفوظ",
            "preserved"
          ) +
          " Waiting-time estimates will return when the queue resumes.",

        variant: "warning",
      };

    case "QUEUE_CLOSED":
      return {
        title: "Queue closed",

        description:
          "Waiting-time information is currently unavailable. Contact the business for assistance.",

        variant: "neutral",
      };

    case "QUEUE_UNAVAILABLE":
      return {
        title: "Queue unavailable",

        description:
          "This queue is currently unavailable. Please contact the business for further information.",

        variant: "warning",
      };

    case "SERVICE_OVERRUN":
      return {
        title: "Service taking longer than expected",

        description:
          "A customer ahead of you is taking longer than estimated. Your position is preserved, and we will update your waiting time when possible.",

        variant: "warning",
      };

    case "TICKET_NOT_IN_QUEUE":
    case "INCONSISTENT_QUEUE":
      return {
        title: "Updating queue information",

        description:
          "Your queue information could not be calculated at this moment. Please check again shortly.",

        variant: "info",
      };

    case "TICKET_INACTIVE":
      return null;

    default:
      return {
        title: "Estimate unavailable",

        description:
          "Waiting-time information is temporarily unavailable.",

        variant: "neutral",
      };
  }
};
