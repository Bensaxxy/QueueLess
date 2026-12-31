import { Schema, model, type Types } from "mongoose";
import type { MembershipStatus, TeamRole } from "./team.constants";

export interface IBusinessMembership {
  businessId: Types.ObjectId;
  userId: Types.ObjectId;
  role: TeamRole;
  status: MembershipStatus;
  invitedBy?: Types.ObjectId;
  queueIds: Types.ObjectId[];
  serviceIds: Types.ObjectId[];
  joinedAt?: Date;
  suspendedAt?: Date;
  removedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IBusinessMembership>({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, immutable: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  role: { type: String, enum: ["OWNER", "MANAGER", "STAFF", "VIEWER"], required: true },
  status: { type: String, enum: ["ACTIVE", "SUSPENDED", "REMOVED"], default: "ACTIVE", required: true },
  invitedBy: { type: Schema.Types.ObjectId, ref: "User" },
  queueIds: [{ type: Schema.Types.ObjectId, ref: "Queue" }],
  serviceIds: [{ type: Schema.Types.ObjectId, ref: "Service" }],
  joinedAt: Date,
  suspendedAt: Date,
  removedAt: Date,
}, { timestamps: true, versionKey: false, collection: "business_memberships" });

schema.index({ businessId: 1, userId: 1 }, { unique: true });
schema.index({ userId: 1, status: 1, updatedAt: -1 });
schema.index({ businessId: 1, status: 1, role: 1 });
schema.index({ businessId: 1, queueIds: 1, status: 1 });

export const BusinessMembership = model<IBusinessMembership>("BusinessMembership", schema);
