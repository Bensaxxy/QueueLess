import mongoose, {
  type ClientSession,
} from "mongoose";

import { ApiError } from "../../utils/api-error";

import {
  QUEUE_EXECUTION_CONFIG,
  QUEUE_EXECUTION_ERROR_CODES,
} from "./queue-execution.constants";

const isServingTicketConflict = (
  error: unknown,
): boolean => {
  if (
    typeof error !== "object" ||
    error === null
  ) {
    return false;
  }

  const mongoError = error as {
    code?: number;
    message?: string;
  };

  return (
    mongoError.code === 11000 &&
    typeof mongoError.message === "string" &&
    mongoError.message.includes(
      QUEUE_EXECUTION_CONFIG.SERVING_TICKET_INDEX_NAME,
    )
  );
};

export const withExecutionTransaction = async <T>(
  callback: (
    session: ClientSession,
  ) => Promise<T>,
): Promise<T> => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      () => callback(session),

      {
        readConcern: {
          level: "snapshot",
        },

        readPreference: "primary",

        writeConcern: {
          w: "majority",
        },
      },
    );
  } catch (error: unknown) {
    if (isServingTicketConflict(error)) {
      throw new ApiError(
        409,

        "Another customer is already being served in this queue.",

        [],

        QUEUE_EXECUTION_ERROR_CODES.ACTIVE_CUSTOMER_EXISTS,
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};