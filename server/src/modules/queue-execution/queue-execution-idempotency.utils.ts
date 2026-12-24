import { createHash, timingSafeEqual } from "node:crypto";

import type { QueueExecutionAction } from "./queue-execution.types";

export interface ExecutionRequestFingerprintInput {
  businessId: string;

  queueId: string;

  actorId: string;

  ticketId: string | null;

  action: QueueExecutionAction;

  expectedRevision: number;
}

export const createExecutionRequestFingerprint = (
  input: ExecutionRequestFingerprintInput,
): string => {
  const payload = JSON.stringify({
    version: 1,

    businessId: input.businessId,

    queueId: input.queueId,

    actorId: input.actorId,

    ticketId: input.ticketId,

    action: input.action,

    expectedRevision: input.expectedRevision,
  });

  return createHash("sha256").update(payload).digest("hex");
};

export const executionFingerprintsMatch = (
  first: string,

  second: string,
): boolean => {
  const validHashPattern = /^[a-f0-9]{64}$/;

  if (!validHashPattern.test(first) || !validHashPattern.test(second)) {
    return false;
  }

  const firstBuffer = Buffer.from(
    first,

    "hex",
  );

  const secondBuffer = Buffer.from(
    second,

    "hex",
  );

  return timingSafeEqual(
    firstBuffer,

    secondBuffer,
  );
};
