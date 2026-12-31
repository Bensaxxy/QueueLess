import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { Business } from "../modules/businesses/business.model";
import { BusinessMembership } from "../modules/team/business-membership.model";

const migrate = async (): Promise<void> => {
  await connectDatabase();
  await BusinessMembership.createIndexes();
  let created = 0;
  let existing = 0;
  const cursor = Business.find({}).select("_id ownerId").lean().cursor();
  for await (const business of cursor) {
    const result = await BusinessMembership.updateOne(
      { businessId: business._id, userId: business.ownerId },
      { $setOnInsert: { businessId: business._id, userId: business.ownerId, role: "OWNER", status: "ACTIVE", joinedAt: business.createdAt ?? new Date(), queueIds: [], serviceIds: [] } },
      { upsert: true },
    );
    if (result.upsertedCount) created += 1;
    else existing += 1;
  }
  console.log(`Team membership migration complete. Owner memberships created: ${created}; already present: ${existing}.`);
};

void migrate()
  .catch((error: unknown) => {
    console.error("Team membership migration failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await disconnectDatabase();
  });
