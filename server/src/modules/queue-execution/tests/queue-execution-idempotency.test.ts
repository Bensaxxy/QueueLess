import { describe, it } from "node:test";

import assert from "node:assert/strict";

import {
  createExecutionRequestFingerprint,
  executionFingerprintsMatch,
  type ExecutionRequestFingerprintInput,
} from "../queue-execution-idempotency.utils";

import { executionActionBodySchema } from "../queue-execution.validation";

const validInput: ExecutionRequestFingerprintInput = {
  businessId: "507f1f77bcf86cd799439011",

  queueId: "507f1f77bcf86cd799439012",

  actorId: "507f1f77bcf86cd799439013",

  ticketId: "507f1f77bcf86cd799439014",

  action: "START_SERVICE",

  expectedRevision: 10,
};

const validRequestId = "a7c47b15-39f8-4a52-94ea-391fe813dca1";

describe("Execution request fingerprint", () => {
  it("generates a valid SHA-256 fingerprint", () => {
    const fingerprint = createExecutionRequestFingerprint(validInput);

    assert.match(
      fingerprint,

      /^[a-f0-9]{64}$/,
    );
  });

  it("generates identical fingerprints for identical requests", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,
    });

    assert.equal(
      first,

      second,
    );
  });

  it("detects different actions", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      action: "COMPLETE_SERVICE",
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("detects different ticket identifiers", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      ticketId: "507f1f77bcf86cd799439015",
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("detects different queue identifiers", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      queueId: "507f1f77bcf86cd799439016",
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("detects different business identifiers", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      businessId: "507f1f77bcf86cd799439017",
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("detects different authenticated users", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      actorId: "507f1f77bcf86cd799439018",
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("detects different expected revisions", () => {
    const first = createExecutionRequestFingerprint(validInput);

    const second = createExecutionRequestFingerprint({
      ...validInput,

      expectedRevision: 11,
    });

    assert.notEqual(
      first,

      second,
    );
  });

  it("supports call-next requests without a ticket ID", () => {
    const fingerprint = createExecutionRequestFingerprint({
      ...validInput,

      action: "CALL_NEXT",

      ticketId: null,
    });

    assert.match(
      fingerprint,

      /^[a-f0-9]{64}$/,
    );
  });
});

describe("Execution fingerprint comparison", () => {
  it("accepts matching fingerprints", () => {
    const fingerprint = createExecutionRequestFingerprint(validInput);

    assert.equal(
      executionFingerprintsMatch(
        fingerprint,

        fingerprint,
      ),

      true,
    );
  });

  it("rejects different fingerprints", () => {
    assert.equal(
      executionFingerprintsMatch(
        "a".repeat(64),

        "b".repeat(64),
      ),

      false,
    );
  });

  it("rejects invalid fingerprints", () => {
    assert.equal(
      executionFingerprintsMatch(
        "invalid",

        "invalid",
      ),

      false,
    );
  });

  it("rejects fingerprints with invalid hexadecimal characters", () => {
    assert.equal(
      executionFingerprintsMatch(
        "z".repeat(64),

        "z".repeat(64),
      ),

      false,
    );
  });
});

describe("Idempotent execution validation", () => {
  it("accepts a valid execution request", () => {
    const result = executionActionBodySchema.safeParse({
      requestId: validRequestId,

      expectedRevision: 10,
    });

    assert.equal(
      result.success,

      true,
    );
  });

  it("rejects a missing request identifier", () => {
    const result = executionActionBodySchema.safeParse({
      expectedRevision: 10,
    });

    assert.equal(
      result.success,

      false,
    );
  });

  it("rejects an invalid request identifier", () => {
    const result = executionActionBodySchema.safeParse({
      requestId: "invalid-request",

      expectedRevision: 10,
    });

    assert.equal(
      result.success,

      false,
    );
  });

  it("rejects a missing expected revision", () => {
    const result = executionActionBodySchema.safeParse({
      requestId: validRequestId,
    });

    assert.equal(
      result.success,

      false,
    );
  });

  it("normalizes uppercase request identifiers", () => {
    const result = executionActionBodySchema.parse({
      requestId: validRequestId.toUpperCase(),

      expectedRevision: 10,
    });

    assert.equal(
      result.requestId,

      validRequestId,
    );
  });

  it("rejects unexpected properties", () => {
    const result = executionActionBodySchema.safeParse({
      requestId: validRequestId,

      expectedRevision: 10,

      unexpected: true,
    });

    assert.equal(
      result.success,

      false,
    );
  });
});
