import { z } from "zod";

export const teamRoleSchema = z.enum(["MANAGER", "STAFF", "VIEWER"]);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid identifier");

export const inviteTeamMemberSchema = z.object({
  email: z.string().trim().email().max(254),
  role: teamRoleSchema,
  queueIds: z.array(objectId).max(100).default([]),
  serviceIds: z.array(objectId).max(100).default([]),
  message: z.string().trim().max(500).optional(),
});

export const invitationTokenSchema = z.object({ token: z.string().min(64).max(256) });
export const memberRoleSchema = z.object({ role: teamRoleSchema });
export const memberStatusSchema = z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) });
export const memberAssignmentsSchema = z.object({
  queueIds: z.array(objectId).max(100),
  serviceIds: z.array(objectId).max(100),
});
