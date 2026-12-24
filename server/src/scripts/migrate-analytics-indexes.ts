import "dotenv/config";

import mongoose from "mongoose";

import { Ticket } from "../modules/tickets/ticket.model";

import {
  ANALYTICS_TICKET_INDEXES,
  type AnalyticsIndexDefinition,
} from "../modules/analytics/analytics-indexes.constants";

// --------------------------------------------------
// Existing MongoDB index
// --------------------------------------------------

interface ExistingIndex {
  name?: string;

  key: Record<string, unknown>;

  unique?: boolean;

  sparse?: boolean;

  hidden?: boolean;

  partialFilterExpression?: unknown;

  expireAfterSeconds?: number;

  collation?: unknown;
}

// --------------------------------------------------
// Migration result
// --------------------------------------------------

interface AnalyticsIndexMigrationResult {
  created: string[];

  existing: string[];

  reused: string[];
}

// --------------------------------------------------
// Resolve database connection URI
// --------------------------------------------------

const getDatabaseUri = (): string => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error("MONGODB_URI is required to migrate analytics indexes.");
  }

  return uri;
};

// --------------------------------------------------
// Compare index key definitions
// --------------------------------------------------

const hasMatchingIndexKeys = (
  existing: Record<string, unknown>,

  expected: Record<string, 1 | -1>,
): boolean => {
  const existingEntries = Object.entries(existing);

  const expectedEntries = Object.entries(expected);

  if (existingEntries.length !== expectedEntries.length) {
    return false;
  }

  return expectedEntries.every(([field, direction], index) => {
    const existingEntry = existingEntries[index];

    return existingEntry?.[0] === field && existingEntry?.[1] === direction;
  });
};

// --------------------------------------------------
// Validate index options
// --------------------------------------------------

const hasCompatibleIndexOptions = (index: ExistingIndex): boolean => {
  return (
    index.unique !== true &&
    index.sparse !== true &&
    index.hidden !== true &&
    index.partialFilterExpression === undefined &&
    index.expireAfterSeconds === undefined &&
    index.collation === undefined
  );
};

// --------------------------------------------------
// Retrieve existing ticket indexes
// --------------------------------------------------

const getExistingTicketIndexes = async (): Promise<ExistingIndex[]> => {
  try {
    return await Ticket.collection.indexes();
  } catch (error) {
    // A new database may not yet contain
    // the ticket collection.

    if (error instanceof mongoose.mongo.MongoServerError && error.code === 26) {
      return [];
    }

    throw error;
  }
};

// --------------------------------------------------
// Resolve an existing compatible index
// --------------------------------------------------

const findCompatibleIndex = (
  definition: AnalyticsIndexDefinition,

  indexes: ExistingIndex[],
): ExistingIndex | undefined => {
  const namedIndex = indexes.find((index) => index.name === definition.name);

  // Detect an existing index using the same name
  // but a different definition.

  if (namedIndex) {
    if (
      !hasMatchingIndexKeys(
        namedIndex.key,

        definition.keys,
      ) ||
      !hasCompatibleIndexOptions(namedIndex)
    ) {
      throw new Error(
        `Conflicting index definition: ${definition.name}. Manual review is required.`,
      );
    }

    return namedIndex;
  }

  // Reuse an equivalent index if it already exists
  // under a different name.

  return indexes.find(
    (index) =>
      hasMatchingIndexKeys(
        index.key,

        definition.keys,
      ) && hasCompatibleIndexOptions(index),
  );
};

// --------------------------------------------------
// Verify all required analytics indexes
// --------------------------------------------------

const verifyAnalyticsIndexes = async (): Promise<void> => {
  const indexes = await getExistingTicketIndexes();

  for (const definition of ANALYTICS_TICKET_INDEXES) {
    const existingIndex = findCompatibleIndex(
      definition,

      indexes,
    );

    if (!existingIndex) {
      throw new Error(
        `Analytics index verification failed: ${definition.name}`,
      );
    }

    console.log(`[Verified] ${existingIndex.name}`);
  }
};

// --------------------------------------------------
// Execute analytics index migration
// --------------------------------------------------

const migrateAnalyticsIndexes =
  async (): Promise<AnalyticsIndexMigrationResult> => {
    const result: AnalyticsIndexMigrationResult = {
      created: [],

      existing: [],

      reused: [],
    };

    let existingIndexes = await getExistingTicketIndexes();

    // Preflight check before creating indexes.

    for (const definition of ANALYTICS_TICKET_INDEXES) {
      findCompatibleIndex(
        definition,

        existingIndexes,
      );
    }

    // Create missing indexes sequentially.

    for (const definition of ANALYTICS_TICKET_INDEXES) {
      const existingIndex = findCompatibleIndex(
        definition,

        existingIndexes,
      );

      if (existingIndex) {
        if (existingIndex.name === definition.name) {
          result.existing.push(definition.name);

          console.log(`[Existing] ${definition.name}`);
        } else {
          result.reused.push(`${definition.name} -> ${existingIndex.name}`);

          console.log(`[Reused] ${existingIndex.name}`);
        }

        continue;
      }

      console.log(`[Creating] ${definition.name}`);

      const createdIndex = await Ticket.collection.createIndex(
        definition.keys,

        {
          name: definition.name,
        },
      );

      result.created.push(createdIndex);

      console.log(`[Created] ${createdIndex}`);

      // Refresh index information after each
      // successful creation.

      existingIndexes = await getExistingTicketIndexes();
    }

    console.log("\nVerifying analytics indexes...\n");

    await verifyAnalyticsIndexes();

    return result;
  };

// --------------------------------------------------
// Migration entry point
// --------------------------------------------------

const main = async (): Promise<void> => {
  console.log("\nStarting QueueLess analytics index migration...\n");

  try {
    const databaseUri = getDatabaseUri();

    // Disable automatic index creation during
    // the explicit migration.

    await mongoose.connect(
      databaseUri,

      {
        autoIndex: false,

        autoCreate: false,

        serverSelectionTimeoutMS: 15_000,
      },
    );

    console.log(`[Connected] Database: ${mongoose.connection.name}`);

    console.log(`[Collection] ${Ticket.collection.collectionName}`);

    console.log(`[Required indexes] ${ANALYTICS_TICKET_INDEXES.length}\n`);

    const result = await migrateAnalyticsIndexes();

    console.log("\nAnalytics index migration completed successfully.");

    console.table({
      required: ANALYTICS_TICKET_INDEXES.length,

      created: result.created.length,

      alreadyExisting: result.existing.length,

      reused: result.reused.length,
    });
  } catch (error) {
    console.error("\nAnalytics index migration failed:", error);

    process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();

      console.log("\nDatabase connection closed.");
    } catch (error) {
      console.error("Failed to close the database connection:", error);

      process.exitCode = 1;
    }
  }
};

void main();
