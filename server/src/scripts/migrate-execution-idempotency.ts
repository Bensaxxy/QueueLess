import "dotenv/config";

import mongoose from "mongoose";

import { QueueExecutionRequest } from "../modules/queue-execution/queue-execution-request.model";

const migrateExecutionIdempotency = async (): Promise<void> => {
  const databaseUri = process.env.MONGODB_URI;

  if (!databaseUri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  try {
    await mongoose.connect(
      databaseUri,

      {
        autoIndex: false,
      },
    );

    console.log("Connected to MongoDB.");

    await QueueExecutionRequest.createIndexes();

    const indexes = await QueueExecutionRequest.collection.indexes();

    console.log("Execution request indexes:");

    for (const index of indexes) {
      console.log(index.name);
    }

    console.log("Execution idempotency migration completed successfully.");
  } finally {
    await mongoose.disconnect();
  }
};

migrateExecutionIdempotency().catch((error: unknown) => {
  console.error(
    "Execution idempotency migration failed:",

    error,
  );

  process.exitCode = 1;
});
