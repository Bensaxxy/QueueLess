import { Schema, model, type Types } from "mongoose";
import type { TeamRole } from "./team.constants";

export interface ITeamAudit {
  businessId: Types.ObjectId;
  actorUserId: Types.ObjectId;
  actorMembershipId?: Types.ObjectId;
  actorRole: TeamRole;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata: Record<string, unknown>;
  requestId?: string;
  occurredAt: Date;
}

const schema = new Schema<ITeamAudit>({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
  actorUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  actorMembershipId: { type: Schema.Types.ObjectId, ref: "BusinessMembership" },
  actorRole: { type: String, enum: ["OWNER", "MANAGER", "STAFF", "VIEWER"], required: true },
  action: { type: String, required: true, maxlength: 100 },
  resourceType: { type: String, required: true, maxlength: 60 },
  resourceId: { type: String, maxlength: 100 },
  metadata: { type: Schema.Types.Mixed, default: {} },
  requestId: { type: String, maxlength: 100 },
  occurredAt: { type: Date, default: Date.now, immutable: true },
}, { versionKey: false, collection: "team_audit_logs" });

schema.index({ businessId: 1, occurredAt: -1, _id: -1 });
schema.index({ businessId: 1, actorUserId: 1, occurredAt: -1 });

export const TeamAudit = model<ITeamAudit>("TeamAudit", schema);
