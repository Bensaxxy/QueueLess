import assert from "node:assert/strict";

import { describe, it } from "node:test";

import {
  QueueStatus,
  TicketStatus,
} from "../../../types/enums";

import {
  canProcessQueue,
  getTicketActionPermissions,
} from "../queue-execution.utils";

import type {
  ExecutionActionContext,
} from "../queue-execution.utils";

import type {
  TicketActionPermissions,
} from "../queue-execution.types";

const TICKET_ID = "ticket-001";

const createContext = (
  overrides: Partial<ExecutionActionContext> = {},
): ExecutionActionContext => {
  return {
    queueStatus: QueueStatus.OPEN,

    isQueueActive: true,

    hasActiveCustomer: false,

    nextTicketId: TICKET_ID,

    hasAvailableCapacity: true,

    hasConsistentState: true,

    ...overrides,
  };
};

const noPermissions: TicketActionPermissions = {
  canCall: false,

  canStart: false,

  canComplete: false,

  canSkip: false,

  canCancel: false,

  canRequeue: false,
};

// --------------------------------------------------
// Queue availability
// --------------------------------------------------

describe("Queue execution availability", () => {
  it("allows execution in an open queue", () => {
    assert.equal(
      canProcessQueue(QueueStatus.OPEN, true),
      true,
    );
  });

  it("allows execution in a paused queue", () => {
    assert.equal(
      canProcessQueue(QueueStatus.PAUSED, true),
      true,
    );
  });

  it("rejects execution in a closed queue", () => {
    assert.equal(
      canProcessQueue(QueueStatus.CLOSED, true),
      false,
    );
  });

  it("rejects execution in an inactive queue", () => {
    for (const status of Object.values(QueueStatus)) {
      assert.equal(
        canProcessQueue(status, false),
        false,
      );
    }
  });
});

// --------------------------------------------------
// Waiting customer permissions
// --------------------------------------------------

describe("Waiting customer permissions", () => {
  it("allows calling the next waiting customer", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.WAITING,

      createContext(),
    );

    assert.deepEqual(permissions, {
      ...noPermissions,

      canCall: true,

      canCancel: true,
    });
  });

  it("prevents calling a customer out of order", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.WAITING,

      createContext({
        nextTicketId: "ticket-002",
      }),
    );

    assert.equal(permissions.canCall, false);

    assert.equal(permissions.canCancel, true);
  });

  it("prevents calling another customer while one is active", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.WAITING,

      createContext({
        hasActiveCustomer: true,
      }),
    );

    assert.equal(permissions.canCall, false);
  });

  it("prevents calling when there is no next ticket", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.WAITING,

      createContext({
        nextTicketId: null,
      }),
    );

    assert.equal(permissions.canCall, false);
  });

  it("allows calling an existing customer when capacity is full", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.WAITING,

      createContext({
        hasAvailableCapacity: false,
      }),
    );

    assert.equal(permissions.canCall, true);
  });
});

// --------------------------------------------------
// Called customer permissions
// --------------------------------------------------

describe("Called customer permissions", () => {
  it("allows starting, skipping and cancelling", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.CALLED,

      createContext({
        hasActiveCustomer: true,
      }),
    );

    assert.deepEqual(permissions, {
      ...noPermissions,

      canStart: true,

      canSkip: true,

      canCancel: true,
    });
  });
});

// --------------------------------------------------
// In-service customer permissions
// --------------------------------------------------

describe("In-service customer permissions", () => {
  it("allows only service completion", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.IN_SERVICE,

      createContext({
        hasActiveCustomer: true,
      }),
    );

    assert.deepEqual(permissions, {
      ...noPermissions,

      canComplete: true,
    });
  });
});

// --------------------------------------------------
// Skipped customer permissions
// --------------------------------------------------

describe("Skipped customer permissions", () => {
  it("allows requeueing when capacity is available", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.SKIPPED,

      createContext(),
    );

    assert.deepEqual(permissions, {
      ...noPermissions,

      canRequeue: true,
    });
  });

  it("prevents requeueing when the queue is full", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.SKIPPED,

      createContext({
        hasAvailableCapacity: false,
      }),
    );

    assert.deepEqual(
      permissions,
      noPermissions,
    );
  });

  it("allows requeueing into a paused queue", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.SKIPPED,

      createContext({
        queueStatus: QueueStatus.PAUSED,
      }),
    );

    assert.equal(permissions.canRequeue, true);
  });

  it("allows requeueing while another customer is being served", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.SKIPPED,

      createContext({
        hasActiveCustomer: true,
      }),
    );

    assert.equal(permissions.canRequeue, true);
  });
});

// --------------------------------------------------
// Terminal ticket permissions
// --------------------------------------------------

describe("Terminal ticket permissions", () => {
  it("disables all actions for completed tickets", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.COMPLETED,

      createContext(),
    );

    assert.deepEqual(
      permissions,
      noPermissions,
    );
  });

  it("disables all actions for cancelled tickets", () => {
    const permissions = getTicketActionPermissions(
      TICKET_ID,

      TicketStatus.CANCELLED,

      createContext(),
    );

    assert.deepEqual(
      permissions,
      noPermissions,
    );
  });
});

// --------------------------------------------------
// Queue safety restrictions
// --------------------------------------------------

describe("Queue safety restrictions", () => {
  for (const status of Object.values(TicketStatus)) {
    it(`blocks ${status} actions in a closed queue`, () => {
      const permissions = getTicketActionPermissions(
        TICKET_ID,

        status,

        createContext({
          queueStatus: QueueStatus.CLOSED,
        }),
      );

      assert.deepEqual(
        permissions,
        noPermissions,
      );
    });

    it(`blocks ${status} actions in an archived queue`, () => {
      const permissions = getTicketActionPermissions(
        TICKET_ID,

        status,

        createContext({
          isQueueActive: false,
        }),
      );

      assert.deepEqual(
        permissions,
        noPermissions,
      );
    });

    it(`blocks ${status} actions in an inconsistent queue`, () => {
      const permissions = getTicketActionPermissions(
        TICKET_ID,

        status,

        createContext({
          hasConsistentState: false,
        }),
      );

      assert.deepEqual(
        permissions,
        noPermissions,
      );
    });
  }
});