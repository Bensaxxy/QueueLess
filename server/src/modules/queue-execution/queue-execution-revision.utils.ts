import { ApiError } from "../../utils/api-error";

import { QUEUE_EXECUTION_ERROR_CODES } from "./queue-execution.constants";

export const isExecutionRevisionCurrent = (
  currentRevision: number,

  expectedRevision: number,
): boolean => {
  return (
    Number.isSafeInteger(currentRevision) &&
    currentRevision >= 0 &&
    Number.isSafeInteger(expectedRevision) &&
    expectedRevision >= 0 &&
    currentRevision === expectedRevision
  );
};

export const assertCurrentExecutionRevision = (
  currentRevision: number,

  expectedRevision: number,
): void => {
  if (!Number.isSafeInteger(currentRevision) || currentRevision < 0) {
    throw new ApiError(
      409,

      "The queue execution revision is invalid. Execution has been temporarily blocked.",

      [],

      QUEUE_EXECUTION_ERROR_CODES.INCONSISTENT_QUEUE_STATE,
    );
  }

  if (
    !isExecutionRevisionCurrent(
      currentRevision,

      expectedRevision,
    )
  ) {
    throw new ApiError(
      409,

      "The queue has changed since your last update. Refresh the queue and try again.",

      [],

      QUEUE_EXECUTION_ERROR_CODES.STALE_EXECUTION_REQUEST,
    );
  }
};
