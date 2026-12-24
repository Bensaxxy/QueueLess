import assert from "node:assert/strict";

import { describe, it } from "node:test";

import { TicketStatus } from "../../../types/enums";

import {
  occupiesQueueCapacity,
  isValidTicketTransition,
} from "../queue-execution.utils";

const expectedCapacity: Record<TicketStatus, boolean> = {
  [TicketStatus.WAITING]: true,

  [TicketStatus.CALLED]: true,

  [TicketStatus.IN_SERVICE]: true,

  [TicketStatus.COMPLETED]: false,

  [TicketStatus.SKIPPED]: false,

  [TicketStatus.CANCELLED]: false,
};

// --------------------------------------------------
// Test-only capacity calculation
// --------------------------------------------------

const getCapacityChange = (
  currentStatus: TicketStatus,

  nextStatus: TicketStatus,
): number => {
  assert.equal(
    isValidTicketTransition(currentStatus, nextStatus),
    true,
    "Capacity cannot be calculated for an invalid transition.",
  );

  return (
    Number(occupiesQueueCapacity(nextStatus)) -
    Number(occupiesQueueCapacity(currentStatus))
  );
};

// --------------------------------------------------
// Capacity occupancy
// --------------------------------------------------

describe("Ticket capacity occupancy", () => {
  for (const status of Object.values(TicketStatus)) {
    it(`${status} capacity occupancy is correct`, () => {
      assert.equal(
        occupiesQueueCapacity(status),

        expectedCapacity[status],
      );
    });
  }
});

// --------------------------------------------------
// Capacity transition changes
// --------------------------------------------------

describe("Ticket transition capacity changes", () => {
  it("calling a customer does not change capacity", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.WAITING,

        TicketStatus.CALLED,
      ),
      0,
    );
  });

  it("starting service does not change capacity", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.CALLED,

        TicketStatus.IN_SERVICE,
      ),
      0,
    );
  });

  it("completing service releases one space", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.IN_SERVICE,

        TicketStatus.COMPLETED,
      ),
      -1,
    );
  });

  it("skipping a customer releases one space", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.CALLED,

        TicketStatus.SKIPPED,
      ),
      -1,
    );
  });

  it("cancelling a waiting customer releases one space", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.WAITING,

        TicketStatus.CANCELLED,
      ),
      -1,
    );
  });

  it("cancelling a called customer releases one space", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.CALLED,

        TicketStatus.CANCELLED,
      ),
      -1,
    );
  });

  it("requeueing a skipped customer reserves one space", () => {
    assert.equal(
      getCapacityChange(
        TicketStatus.SKIPPED,

        TicketStatus.WAITING,
      ),
      1,
    );
  });
});

// --------------------------------------------------
// Complete capacity lifecycle
// --------------------------------------------------

describe("Complete capacity lifecycle", () => {
  it("returns capacity to zero after normal service", () => {
    let activeCount = 1;

    activeCount += getCapacityChange(
      TicketStatus.WAITING,

      TicketStatus.CALLED,
    );

    assert.equal(activeCount, 1);

    activeCount += getCapacityChange(
      TicketStatus.CALLED,

      TicketStatus.IN_SERVICE,
    );

    assert.equal(activeCount, 1);

    activeCount += getCapacityChange(
      TicketStatus.IN_SERVICE,

      TicketStatus.COMPLETED,
    );

    assert.equal(activeCount, 0);
  });

  it("correctly manages capacity across skip and requeue cycles", () => {
    let activeCount = 1;

    for (let cycle = 0; cycle < 10; cycle++) {
      activeCount += getCapacityChange(
        TicketStatus.WAITING,

        TicketStatus.CALLED,
      );

      assert.equal(activeCount, 1);

      activeCount += getCapacityChange(
        TicketStatus.CALLED,

        TicketStatus.SKIPPED,
      );

      assert.equal(activeCount, 0);

      activeCount += getCapacityChange(
        TicketStatus.SKIPPED,

        TicketStatus.WAITING,
      );

      assert.equal(activeCount, 1);
    }

    activeCount += getCapacityChange(
      TicketStatus.WAITING,

      TicketStatus.CANCELLED,
    );

    assert.equal(activeCount, 0);
  });

  it("counts only active ticket statuses", () => {
    const tickets = [
      TicketStatus.WAITING,
      TicketStatus.WAITING,
      TicketStatus.CALLED,
      TicketStatus.COMPLETED,
      TicketStatus.SKIPPED,
      TicketStatus.CANCELLED,
    ];

    const activeCount = tickets.filter(occupiesQueueCapacity).length;

    assert.equal(activeCount, 3);
  });

  it("rejects capacity changes for invalid transitions", () => {
    assert.throws(() => {
      getCapacityChange(
        TicketStatus.COMPLETED,

        TicketStatus.WAITING,
      );
    });
  });
});
