import { Schema, model, type Types } from "mongoose";
import type { InvitationStatus, TeamRole } from "./team.constants";

export interface ITeamInvitation {
  businessId: Types.ObjectId;
  email: string;
  role: Exclude<TeamRole, "OWNER">;
  invitedBy: Types.ObjectId;
  tokenHash: string;
  status: InvitationStatus;
  queueIds: Types.ObjectId[];
  serviceIds: Types.ObjectId[];
  expiresAt: Date;
  acceptedAt?: Date;
  declinedAt?: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<ITeamInvitation>({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  role: { type: String, enum: ["MANAGER", "STAFF", "VIEWER"], required: true },
  invitedBy: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  tokenHash: { type: String, required: true, select: false },
  status: { type: String, enum: ["PENDING", "ACCEPTED", "DECLINED", "EXPIRED", "REVOKED"], default: "PENDING", required: true },
  queueIds: [{ type: Schema.Types.ObjectId, ref: "Queue" }],
  serviceIds: [{ type: Schema.Types.ObjectId, ref: "Service" }],
  expiresAt: { type: Date, required: true },
  acceptedAt: Date,
  declinedAt: Date,
  revokedAt: Date,
}, { timestamps: true, versionKey: false, collection: "team_invitations" });

schema.index({ tokenHash: 1 }, { unique: true });
schema.index({ businessId: 1, status: 1, createdAt: -1 });
schema.index({ businessId: 1, email: 1, status: 1 });
schema.index({ businessId: 1, email: 1 }, { unique: true, partialFilterExpression: { status: "PENDING" }, name: "one_pending_team_invitation_per_email" });
schema.index({ expiresAt: 1, status: 1 });

export const TeamInvitation = model<ITeamInvitation>("TeamInvitation", schema);
