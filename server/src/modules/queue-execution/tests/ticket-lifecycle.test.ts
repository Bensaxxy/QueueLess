import assert from "node:assert/strict";

import { describe, it } from "node:test";

import { TicketStatus } from "../../../types/enums";

import { ApiError } from "../../../utils/api-error";

import {
  isValidTicketTransition,
  assertValidTicketTransition,
} from "../queue-execution.utils";

const expectedTransitions: Readonly<
  Record<TicketStatus, readonly TicketStatus[]>
> = {
  [TicketStatus.WAITING]: [TicketStatus.CALLED, TicketStatus.CANCELLED],

  [TicketStatus.CALLED]: [
    TicketStatus.IN_SERVICE,
    TicketStatus.SKIPPED,
    TicketStatus.CANCELLED,
  ],

  [TicketStatus.IN_SERVICE]: [TicketStatus.COMPLETED],

  [TicketStatus.SKIPPED]: [TicketStatus.WAITING],

  [TicketStatus.COMPLETED]: [],

  [TicketStatus.CANCELLED]: [],
};

const statuses = Object.values(TicketStatus);

// --------------------------------------------------
// Complete transition matrix
// --------------------------------------------------

describe("Ticket lifecycle transitions", () => {
  for (const currentStatus of statuses) {
    for (const nextStatus of statuses) {
      const expected = expectedTransitions[currentStatus].includes(nextStatus);

      it(`${currentStatus} -> ${nextStatus}: ${
        expected ? "allowed" : "rejected"
      }`, () => {
        const result = isValidTicketTransition(currentStatus, nextStatus);

        assert.equal(result, expected);

        if (expected) {
          assert.doesNotThrow(() => {
            assertValidTicketTransition(currentStatus, nextStatus);
          });

          return;
        }

        assert.throws(() => {
          assertValidTicketTransition(currentStatus, nextStatus);
        }, ApiError);
      });
    }
  }
});

// --------------------------------------------------
// Complete customer journey
// --------------------------------------------------

describe("Complete customer lifecycle", () => {
  it("supports the normal service lifecycle", () => {
    const journey = [
      TicketStatus.WAITING,
      TicketStatus.CALLED,
      TicketStatus.IN_SERVICE,
      TicketStatus.COMPLETED,
    ];

    for (let index = 0; index < journey.length - 1; index++) {
      assert.equal(
        isValidTicketTransition(journey[index]!, journey[index + 1]!),
        true,
      );
    }
  });

  it("supports skipping and requeueing a customer", () => {
    const journey = [
      TicketStatus.WAITING,
      TicketStatus.CALLED,
      TicketStatus.SKIPPED,
      TicketStatus.WAITING,
      TicketStatus.CALLED,
      TicketStatus.IN_SERVICE,
      TicketStatus.COMPLETED,
    ];

    for (let index = 0; index < journey.length - 1; index++) {
      assert.equal(
        isValidTicketTransition(journey[index]!, journey[index + 1]!),
        true,
      );
    }
  });

  it("allows cancellation before a customer is called", () => {
    assert.equal(
      isValidTicketTransition(TicketStatus.WAITING, TicketStatus.CANCELLED),
      true,
    );
  });

  it("allows cancellation after a customer is called", () => {
    assert.equal(
      isValidTicketTransition(TicketStatus.CALLED, TicketStatus.CANCELLED),
      true,
    );
  });

  it("prevents cancellation during service", () => {
    assert.equal(
      isValidTicketTransition(TicketStatus.IN_SERVICE, TicketStatus.CANCELLED),
      false,
    );
  });

  it("prevents reopening completed tickets", () => {
    for (const status of statuses) {
      assert.equal(
        isValidTicketTransition(TicketStatus.COMPLETED, status),
        false,
      );
    }
  });

  it("prevents reopening cancelled tickets", () => {
    for (const status of statuses) {
      assert.equal(
        isValidTicketTransition(TicketStatus.CANCELLED, status),
        false,
      );
    }
  });
});
