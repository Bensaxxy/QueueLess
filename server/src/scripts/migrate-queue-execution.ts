import "dotenv/config";

import mongoose from "mongoose";

import { Queue } from "../modules/queues/queue.model";

import { Ticket } from "../modules/tickets/ticket.model";

import { TicketStatus } from "../types/enums";

const migrateQueueExecution = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  await mongoose.connect(mongoUri, {
    autoIndex: false,
  });

  try {
    console.log("Connected to MongoDB.");

    const conflictingQueues = await Ticket.aggregate([
      {
        $match: {
          status: {
            $in: [TicketStatus.CALLED, TicketStatus.IN_SERVICE],
          },
        },
      },

      {
        $group: {
          _id: "$queueId",

          count: {
            $sum: 1,
          },
        },
      },

      {
        $match: {
          count: {
            $gt: 1,
          },
        },
      },
    ]);

    if (conflictingQueues.length > 0) {
      console.error("Conflicting serving tickets detected:", conflictingQueues);

      throw new Error(
        "Resolve inconsistent queues before creating the unique index.",
      );
    }

    const migrationResult = await Queue.updateMany(
      {
        executionRevision: {
          $exists: false,
        },
      },

      {
        $set: {
          executionRevision: 0,
        },
      },

      {
        timestamps: false,
      },
    );

    console.log(`Updated ${migrationResult.modifiedCount} existing queues.`);

    await Ticket.createIndexes();

    console.log("Ticket indexes created successfully.");

    console.log("Queue execution migration completed.");
  } finally {
    await mongoose.disconnect();
  }
};

migrateQueueExecution().catch((error: unknown) => {
  console.error("Queue execution migration failed:", error);

  process.exitCode = 1;
});
