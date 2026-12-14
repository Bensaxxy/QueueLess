import { QueueStatus, TicketStatus } from "../../../types/enums";

import {
  QUEUE_ESTIMATION_CONFIG,
  QUEUE_ESTIMATION_REASONS,
  ESTIMATION_ACTIVE_STATUSES,
} from "./queue-estimation.constants";

import type {
  QueueEstimationTicket,
  QueueEstimationInput,
  QueueEstimationResult,
} from "./queue-estimation.types";

export const normalizeServiceDuration = (duration: number): number => {
  if (
    !Number.isFinite(duration) ||
    duration < QUEUE_ESTIMATION_CONFIG.MIN_SERVICE_DURATION ||
    duration > QUEUE_ESTIMATION_CONFIG.MAX_SERVICE_DURATION
  ) {
    return QUEUE_ESTIMATION_CONFIG.DEFAULT_SERVICE_DURATION;
  }

  return duration;
};

export const calculateRemainingServiceMinutes = (
  ticket: QueueEstimationTicket,

  now: Date,
): number | null => {
  const duration = normalizeServiceDuration(ticket.estimatedServiceDuration);

  if (ticket.status !== TicketStatus.IN_SERVICE) {
    return duration;
  }

  if (!ticket.startedAt) {
    return null;
  }

  const elapsedMilliseconds = now.getTime() - ticket.startedAt.getTime();

  if (!Number.isFinite(elapsedMilliseconds) || elapsedMilliseconds < 0) {
    return null;
  }

  const elapsedMinutes =
    elapsedMilliseconds / QUEUE_ESTIMATION_CONFIG.MILLISECONDS_PER_MINUTE;

  return Math.max(0, duration - elapsedMinutes);
};

const getStatusPriority = (status: TicketStatus): number => {
  switch (status) {
    case TicketStatus.IN_SERVICE:
      return 0;

    case TicketStatus.CALLED:
      return 1;

    case TicketStatus.WAITING:
      return 2;

    default:
      return 3;
  }
};

export const sortActiveQueueTickets = (
  tickets: QueueEstimationTicket[],
): QueueEstimationTicket[] => {
  return tickets
    .filter((ticket) => ESTIMATION_ACTIVE_STATUSES.includes(ticket.status))
    .sort((first, second) => {
      const priorityDifference =
        getStatusPriority(first.status) - getStatusPriority(second.status);

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      const queuedAtDifference =
        first.queuedAt.getTime() - second.queuedAt.getTime();

      if (queuedAtDifference !== 0) {
        return queuedAtDifference;
      }

      const numberDifference = first.ticketNumber - second.ticketNumber;

      if (numberDifference !== 0) {
        return numberDifference;
      }

      return first.id.localeCompare(second.id);
    });
};

export const calculateQueueEstimation = (
  input: QueueEstimationInput,
): QueueEstimationResult => {
  const {
    ticketId,
    ticketStatus,
    queueStatus,
    isQueueActive,
    isBusinessActive,
    tickets,
    calculatedAt,
  } = input;

  const activeTickets = sortActiveQueueTickets(tickets);

  const servingTickets = activeTickets.filter(
    (ticket) =>
      ticket.status === TicketStatus.IN_SERVICE ||
      ticket.status === TicketStatus.CALLED,
  );

  const currentService = activeTickets.find(
    (ticket) => ticket.status === TicketStatus.IN_SERVICE,
  );

  const remainingServiceMinutes = currentService
    ? calculateRemainingServiceMinutes(currentService, calculatedAt)
    : null;

  const base: QueueEstimationResult = {
    position: null,

    peopleAhead: null,

    estimatedWaitMinutes: null,

    estimatedServiceStartAt: null,

    currentServiceRemainingMinutes:
      remainingServiceMinutes === null
        ? null
        : Math.ceil(remainingServiceMinutes),

    totalActiveCustomers: activeTickets.length,

    isEstimateAvailable: false,

    reason: QUEUE_ESTIMATION_REASONS.TICKET_INACTIVE,

    calculatedAt: calculatedAt.toISOString(),

    algorithmVersion: QUEUE_ESTIMATION_CONFIG.ALGORITHM_VERSION,
  };

  // Completed, skipped and cancelled tickets
  // do not have an active queue position.

  if (!ESTIMATION_ACTIVE_STATUSES.includes(ticketStatus)) {
    return base;
  }

  const ticketIndex = activeTickets.findIndex(
    (ticket) => ticket.id === ticketId,
  );

  if (ticketIndex === -1) {
    return {
      ...base,

      reason: QUEUE_ESTIMATION_REASONS.TICKET_NOT_IN_QUEUE,
    };
  }

  const targetTicket = activeTickets[ticketIndex];

  if (targetTicket.status !== ticketStatus || servingTickets.length > 1) {
    return {
      ...base,

      reason: QUEUE_ESTIMATION_REASONS.INCONSISTENT_QUEUE,
    };
  }

  const position =
    ticketStatus === TicketStatus.IN_SERVICE ? null : ticketIndex + 1;

  const peopleAhead =
    ticketStatus === TicketStatus.IN_SERVICE ? 0 : ticketIndex;

  const positionedResult = {
    ...base,
    position,
    peopleAhead,
  };

  if (!isQueueActive || !isBusinessActive) {
    return {
      ...positionedResult,

      reason: QUEUE_ESTIMATION_REASONS.QUEUE_UNAVAILABLE,
    };
  }

  if (queueStatus === QueueStatus.CLOSED) {
    return {
      ...positionedResult,

      reason: QUEUE_ESTIMATION_REASONS.QUEUE_CLOSED,
    };
  }

  // Customers already called or receiving
  // service do not have any remaining wait.

  if (
    ticketStatus === TicketStatus.CALLED ||
    ticketStatus === TicketStatus.IN_SERVICE
  ) {
    return {
      ...positionedResult,

      estimatedWaitMinutes: 0,

      isEstimateAvailable: true,

      reason: QUEUE_ESTIMATION_REASONS.AVAILABLE,
    };
  }

  // Preserve queue position while paused,
  // but avoid promising a service start time.

  if (queueStatus === QueueStatus.PAUSED) {
    return {
      ...positionedResult,

      reason: QUEUE_ESTIMATION_REASONS.QUEUE_PAUSED,
    };
  }

  const ticketsAhead = activeTickets.slice(0, ticketIndex);

  let totalWaitMinutes = 0;

  for (const ticket of ticketsAhead) {
    const remainingMinutes = calculateRemainingServiceMinutes(
      ticket,
      calculatedAt,
    );

    if (remainingMinutes === null) {
      return {
        ...positionedResult,

        reason: QUEUE_ESTIMATION_REASONS.INCONSISTENT_QUEUE,
      };
    }

    if (ticket.status === TicketStatus.IN_SERVICE && remainingMinutes === 0) {
      return {
        ...positionedResult,

        reason: QUEUE_ESTIMATION_REASONS.SERVICE_OVERRUN,
      };
    }

    totalWaitMinutes += remainingMinutes;
  }

  const estimatedWaitMinutes = Math.ceil(totalWaitMinutes);

  const estimatedServiceStartAt = new Date(
    calculatedAt.getTime() +
      estimatedWaitMinutes * QUEUE_ESTIMATION_CONFIG.MILLISECONDS_PER_MINUTE,
  ).toISOString();

  return {
    ...positionedResult,

    estimatedWaitMinutes,

    estimatedServiceStartAt,

    isEstimateAvailable: true,

    reason: QUEUE_ESTIMATION_REASONS.AVAILABLE,
  };
};
