import type { ChangeStream } from "mongodb";
import { BusinessMembership, type IBusinessMembership } from "../../team/business-membership.model";
import { revokeBusinessMemberConnections } from "./realtime-member-revocation";

let membershipChanges: ChangeStream<IBusinessMembership> | null = null;

export const startRealtimeMemberRevocationStream = (): void => {
  if (membershipChanges) return;
  try {
    membershipChanges = BusinessMembership.watch(
      [{ $match: { operationType: { $in: ["update", "replace"] } } }],
      { fullDocument: "updateLookup" },
    );
    membershipChanges.on("change", (change) => {
      const member = "fullDocument" in change ? change.fullDocument : null;
      if (!member) return;
      revokeBusinessMemberConnections(member.businessId.toString(), member.userId.toString());
    });
    membershipChanges.on("error", (error) => {
      console.error("Cross-instance membership revocation stream error:", error instanceof Error ? error.message : "Unknown change stream error");
    });
  } catch (error) {
    membershipChanges = null;
    console.error("Cross-instance membership revocation stream could not start:", error instanceof Error ? error.message : "Unknown change stream error");
  }
};

export const stopRealtimeMemberRevocationStream = async (): Promise<void> => {
  const stream = membershipChanges;
  membershipChanges = null;
  if (stream) await stream.close();
};
