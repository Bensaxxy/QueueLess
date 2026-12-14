import { test } from "node:test";

import assert from "node:assert/strict";

import { QueueStatus, TicketStatus } from "../../../../types/enums";

import { calculateQueueEstimation } from "../queue-estimation.utils";

import type {
  QueueEstimationInput,
  QueueEstimationTicket,
} from "../queue-estimation.types";

const now = new Date("2026-12-14T10:00:00.000Z");

const createTicket = (
  ticketNumber: number,

  duration: number,

  status: TicketStatus = TicketStatus.WAITING,

  overrides: Partial<QueueEstimationTicket> = {},
): QueueEstimationTicket => ({
  id: `ticket-${ticketNumber}`,

  ticketNumber,

  status,

  estimatedServiceDuration: duration,

  queuedAt: new Date(now.getTime() - (100 - ticketNumber) * 60_000),

  ...overrides,
});

const createInput = (
  tickets: QueueEstimationTicket[],

  overrides: Partial<QueueEstimationInput> = {},
): QueueEstimationInput => ({
  ticketId: "ticket-3",

  ticketStatus: TicketStatus.WAITING,

  queueStatus: QueueStatus.OPEN,

  isQueueActive: true,

  isBusinessActive: true,

  tickets,

  calculatedAt: now,

  ...overrides,
});

test("calculates position and total waiting time", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20),
      createTicket(2, 35),
      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 3);

  assert.equal(result.peopleAhead, 2);

  assert.equal(result.estimatedWaitMinutes, 55);

  assert.equal(result.isEstimateAvailable, true);
});

test("excludes the customer's own service duration", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20),
      createTicket(2, 35),
      createTicket(3, 120),
    ]),
  );

  assert.equal(result.estimatedWaitMinutes, 55);
});

test("subtracts elapsed service time", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.IN_SERVICE, {
        startedAt: new Date(now.getTime() - 12 * 60_000),
      }),

      createTicket(2, 35),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.currentServiceRemainingMinutes, 8);

  assert.equal(result.estimatedWaitMinutes, 43);
});

test("excludes cancelled customers", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.CANCELLED),

      createTicket(2, 35),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 2);

  assert.equal(result.peopleAhead, 1);

  assert.equal(result.estimatedWaitMinutes, 35);
});

test("excludes completed and skipped customers", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.COMPLETED),

      createTicket(2, 35, TicketStatus.SKIPPED),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 1);

  assert.equal(result.peopleAhead, 0);

  assert.equal(result.estimatedWaitMinutes, 0);
});

test("preserves position when the queue is paused", () => {
  const result = calculateQueueEstimation(
    createInput(
      [createTicket(1, 20), createTicket(2, 35), createTicket(3, 10)],

      {
        queueStatus: QueueStatus.PAUSED,
      },
    ),
  );

  assert.equal(result.position, 3);

  assert.equal(result.peopleAhead, 2);

  assert.equal(result.estimatedWaitMinutes, null);

  assert.equal(result.reason, "QUEUE_PAUSED");
});

test("returns no estimate when a service overruns", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.IN_SERVICE, {
        startedAt: new Date(now.getTime() - 25 * 60_000),
      }),

      createTicket(2, 35),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 3);

  assert.equal(result.estimatedWaitMinutes, null);

  assert.equal(result.reason, "SERVICE_OVERRUN");
});

test("orders requeued tickets using queuedAt", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.WAITING, {
        queuedAt: now,
      }),

      createTicket(2, 35),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 2);

  assert.equal(result.estimatedWaitMinutes, 35);
});

test("returns zero wait for a called ticket", () => {
  const result = calculateQueueEstimation(
    createInput(
      [
        createTicket(1, 20),

        createTicket(2, 35),

        createTicket(3, 10, TicketStatus.CALLED),
      ],

      {
        ticketStatus: TicketStatus.CALLED,
      },
    ),
  );

  assert.equal(result.position, 1);

  assert.equal(result.peopleAhead, 0);

  assert.equal(result.estimatedWaitMinutes, 0);
});

test("returns no position for cancelled tickets", () => {
  const result = calculateQueueEstimation(
    createInput(
      [
        createTicket(1, 20),

        createTicket(2, 35),

        createTicket(3, 10, TicketStatus.CANCELLED),
      ],

      {
        ticketStatus: TicketStatus.CANCELLED,
      },
    ),
  );

  assert.equal(result.position, null);

  assert.equal(result.peopleAhead, null);

  assert.equal(result.estimatedWaitMinutes, null);

  assert.equal(result.reason, "TICKET_INACTIVE");
});

test("rejects inconsistent multiple serving tickets", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.IN_SERVICE, {
        startedAt: now,
      }),

      createTicket(2, 35, TicketStatus.CALLED),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.isEstimateAvailable, false);

  assert.equal(result.reason, "INCONSISTENT_QUEUE");
});

test("includes the service duration of a called customer ahead", () => {
  const result = calculateQueueEstimation(
    createInput([
      createTicket(1, 20, TicketStatus.CALLED),

      createTicket(2, 35),

      createTicket(3, 10),
    ]),
  );

  assert.equal(result.position, 3);

  assert.equal(result.estimatedWaitMinutes, 55);
});
