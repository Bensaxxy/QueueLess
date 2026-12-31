import mongoose, { Types } from "mongoose";
import { env } from "../../config/env";
import { ApiError } from "../../utils/api-error";
import { generateSecureToken, hashSecureToken } from "../../utils/secure-token";
import { Business, type BusinessDocument } from "../businesses/business.model";
import { User } from "../users/user.model";
import { Queue } from "../queues/queue.model";
import { Service } from "../services/service.model";
import { sendEmail } from "../email/email.service";
import { baseEmailTemplate } from "../email/templates/base.template";
import { BusinessMembership, type IBusinessMembership } from "./business-membership.model";
import { TeamInvitation } from "./team-invitation.model";
import { TeamAudit } from "./team-audit.model";
import { ROLE_PERMISSIONS, TEAM_CONFIG, type TeamPermission, type TeamRole } from "./team.constants";
import { revokeBusinessMemberConnections } from "../realtime/auth/realtime-member-revocation";
import { getSelectedBusinessWorkspace } from "./business-workspace-context";

interface TeamAccess {
  business: BusinessDocument;
  role: TeamRole;
  membership: (IBusinessMembership & { _id: Types.ObjectId }) | null;
}

export interface AcceptedTeamInvitationResult {
  membershipId: string;
  businessId: string;
  role: TeamRole;
  invitationId: string;
  invitedBy: string;
}

const forbidden = (): ApiError => new ApiError(403, "You do not have permission to perform this team operation.", [], "TEAM_PERMISSION_DENIED");

export const getTeamAccess = async (userId: string, selectedBusinessId = getSelectedBusinessWorkspace()): Promise<TeamAccess> => {
  if (selectedBusinessId) {
    const ownerBusiness = await Business.findOne({ _id: selectedBusinessId, ownerId: userId, isActive: true });
    if (ownerBusiness) return { business: ownerBusiness, role: "OWNER", membership: null };
    const membership = await BusinessMembership.findOne({ userId, businessId: selectedBusinessId, status: "ACTIVE" });
    if (!membership) throw new ApiError(403, "You do not have active access to this business.", [], "BUSINESS_MEMBERSHIP_REQUIRED");
    const business = await Business.findOne({ _id: selectedBusinessId, isActive: true });
    if (!business) throw new ApiError(403, "This business is unavailable.", [], "BUSINESS_INACTIVE");
    return { business, role: membership.role, membership };
  }

  const ownerBusiness = await Business.findOne({ ownerId: userId, isActive: true });
  if (ownerBusiness) return { business: ownerBusiness, role: "OWNER", membership: null };

  const memberships = await BusinessMembership.find({ userId, status: "ACTIVE" }).sort({ updatedAt: -1 }).limit(2);
  if (memberships.length === 0) throw new ApiError(404, "No active business membership was found.", [], "BUSINESS_MEMBERSHIP_NOT_FOUND");
  if (memberships.length > 1) throw new ApiError(409, "Select an active business before continuing.", [], "BUSINESS_SELECTION_REQUIRED");
  const membership = memberships[0];
  const business = await Business.findOne({ _id: membership.businessId, isActive: true });
  if (!business) throw new ApiError(403, "This business is unavailable.", [], "BUSINESS_INACTIVE");
  return { business, role: membership.role, membership };
};

const requirePermission = (access: TeamAccess, permission: TeamPermission): void => {
  if (!ROLE_PERMISSIONS[access.role].includes(permission)) throw forbidden();
};

const requireOwner = (access: TeamAccess): void => {
  if (access.role !== "OWNER") throw forbidden();
};

const recordAudit = async (
  access: TeamAccess,
  actorUserId: string,
  action: string,
  resourceType: string,
  resourceId?: string,
  metadata: Record<string, unknown> = {},
  requestId?: string,
): Promise<void> => {
  try {
    await TeamAudit.create({
      businessId: access.business._id,
      actorUserId: new Types.ObjectId(actorUserId),
      actorMembershipId: access.membership?._id,
      actorRole: access.role,
      action,
      resourceType,
      resourceId,
      metadata,
      requestId,
    });
  } catch (error) {
    console.error("Team audit record could not be saved.", error instanceof Error ? error.message : "Unknown audit error");
  }
};

const validateAssignments = async (businessId: Types.ObjectId, queueIds: string[], serviceIds: string[]): Promise<void> => {
  const uniqueQueueIds = [...new Set(queueIds)];
  const uniqueServiceIds = [...new Set(serviceIds)];
  const [queues, services] = await Promise.all([
    uniqueQueueIds.length ? Queue.countDocuments({ _id: { $in: uniqueQueueIds }, businessId }) : 0,
    uniqueServiceIds.length ? Service.countDocuments({ _id: { $in: uniqueServiceIds }, businessId }) : 0,
  ]);
  if (queues !== uniqueQueueIds.length || services !== uniqueServiceIds.length) {
    throw new ApiError(400, "One or more assignments do not belong to this business.", [], "INVALID_TEAM_ASSIGNMENT");
  }
};

const toMembershipResponse = async (membership: IBusinessMembership & { _id: Types.ObjectId }) => {
  const user = await User.findById(membership.userId).select("firstName lastName email avatarUrl").lean();
  return {
    id: membership._id.toString(),
    user: user ? { id: membership.userId.toString(), firstName: user.firstName, lastName: user.lastName, email: user.email, avatarUrl: user.avatarUrl ?? null } : null,
    role: membership.role,
    status: membership.status,
    queueIds: membership.queueIds.map(String),
    serviceIds: membership.serviceIds.map(String),
    joinedAt: membership.joinedAt?.toISOString() ?? null,
    suspendedAt: membership.suspendedAt?.toISOString() ?? null,
    removedAt: membership.removedAt?.toISOString() ?? null,
    createdAt: membership.createdAt.toISOString(),
  };
};

export const listTeamMembers = async (userId: string, options: { page?: number; limit?: number; search?: string; role?: string; status?: string }) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.read");
  if (access.role === "OWNER") await ensureOwnerMembership(access.business._id, access.business.ownerId);
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(TEAM_CONFIG.MAX_PAGE_SIZE, Math.max(1, options.limit ?? TEAM_CONFIG.DEFAULT_PAGE_SIZE));
  const filter: Record<string, unknown> = { businessId: access.business._id };
  if (options.role && ["OWNER", "MANAGER", "STAFF", "VIEWER"].includes(options.role)) filter.role = options.role;
  if (options.status && ["ACTIVE", "SUSPENDED", "REMOVED"].includes(options.status)) filter.status = options.status;
  const search = options.search?.trim();
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matchingUserIds = await User.find({ $or: [{ firstName: new RegExp(escaped, "i") }, { lastName: new RegExp(escaped, "i") }, { email: new RegExp(escaped, "i") }] }).distinct("_id");
    filter.userId = { $in: matchingUserIds };
  }
  const total = await BusinessMembership.countDocuments(filter);
  const memberships = await BusinessMembership.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  const members = await Promise.all(memberships.map(toMembershipResponse));
  return { members, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }, business: { id: access.business._id.toString(), name: access.business.name }, role: access.role, permissions: ROLE_PERMISSIONS[access.role] };
};

export const listTeamInvitations = async (userId: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.read");
  await TeamInvitation.updateMany({ businessId: access.business._id, status: "PENDING", expiresAt: { $lte: new Date() } }, { $set: { status: "EXPIRED" } });
  const invitations = await TeamInvitation.find({ businessId: access.business._id }).sort({ createdAt: -1 }).limit(200).populate("invitedBy", "firstName lastName").lean();
  return invitations.map((item) => ({
    id: item._id.toString(), email: item.email, role: item.role, status: item.status,
    queueIds: item.queueIds.map(String), serviceIds: item.serviceIds.map(String),
    expiresAt: item.expiresAt.toISOString(), createdAt: item.createdAt.toISOString(),
    invitedBy: item.invitedBy && typeof item.invitedBy === "object" ? { firstName: (item.invitedBy as { firstName?: string }).firstName, lastName: (item.invitedBy as { lastName?: string }).lastName } : null,
  }));
};

export const createTeamInvitation = async (userId: string, input: { email: string; role: Exclude<TeamRole, "OWNER">; queueIds: string[]; serviceIds: string[]; message?: string }, requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.invite");
  if (access.role !== "OWNER" && input.role === "MANAGER") throw forbidden();
  const email = input.email.trim().toLowerCase();
  const target = await User.findOne({ email }).select("_id firstName");
  if (target && await BusinessMembership.exists({ businessId: access.business._id, userId: target._id, status: { $in: ["ACTIVE", "SUSPENDED"] } })) {
    throw new ApiError(409, "This person already has a membership in this business.", [], "TEAM_MEMBER_EXISTS");
  }
  await TeamInvitation.updateMany({ businessId: access.business._id, email, status: "PENDING", expiresAt: { $lte: new Date() } }, { $set: { status: "EXPIRED" } });
  const pending = await TeamInvitation.findOne({ businessId: access.business._id, email, status: "PENDING", expiresAt: { $gt: new Date() } });
  if (pending) throw new ApiError(409, "A pending invitation already exists for this email.", [], "TEAM_INVITATION_EXISTS");
  await validateAssignments(access.business._id, input.queueIds, input.serviceIds);
  const secureToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + TEAM_CONFIG.INVITATION_EXPIRY_DAYS * 86_400_000);
  let invitation: NonNullable<Awaited<ReturnType<typeof TeamInvitation.findOne>>>;
  try {
    invitation = await TeamInvitation.create({ businessId: access.business._id, email, role: input.role, invitedBy: new Types.ObjectId(userId), tokenHash: secureToken.tokenHash, queueIds: [...new Set(input.queueIds)], serviceIds: [...new Set(input.serviceIds)], expiresAt, status: "PENDING" });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new ApiError(409, "A pending invitation already exists for this email.", [], "TEAM_INVITATION_EXISTS");
    }
    throw error;
  }
  await recordAudit(access, userId, "team.invitation.created", "invitation", invitation._id.toString(), { email, role: input.role, queueCount: invitation.queueIds.length, serviceCount: invitation.serviceIds.length }, requestId);
  const inviteUrl = new URL("/team/invitation", env.CLIENT_URL);
  inviteUrl.searchParams.set("token", secureToken.token);
  const html = baseEmailTemplate({ title: `Join ${access.business.name} on QueueLess`, firstName: target?.firstName ?? email.split("@")[0], message: `${access.business.name} invited you to join its QueueLess team as ${input.role.toLowerCase()}.${input.message ? ` Message: ${input.message}` : ""}`, buttonText: "Review invitation", buttonUrl: inviteUrl.toString(), notice: `This invitation expires in ${TEAM_CONFIG.INVITATION_EXPIRY_DAYS} days. If you were not expecting it, you can ignore this email.` });
  let emailSent = false;
  try {
    await sendEmail({ to: email, subject: `Invitation to join ${access.business.name} on QueueLess`, html, text: `You have been invited to join ${access.business.name} on QueueLess as ${input.role}. Review the invitation: ${inviteUrl.toString()}` });
    emailSent = true;
  } catch (error) {
    console.error("Team invitation email delivery failed", error instanceof Error ? error.message : "Unknown delivery error");
  }
  return { id: invitation._id.toString(), email, role: input.role, expiresAt: expiresAt.toISOString(), emailSent };
};

export const previewTeamInvitation = async (token: string) => {
  const invitation = await TeamInvitation.findOne({ tokenHash: hashSecureToken(token), status: "PENDING" }).select("+tokenHash");
  if (!invitation || invitation.expiresAt.getTime() <= Date.now()) throw new ApiError(404, "This invitation is invalid or has expired.", [], "TEAM_INVITATION_UNAVAILABLE");
  const business = await Business.findById(invitation.businessId).select("name logoUrl").lean();
  return { email: invitation.email, role: invitation.role, businessName: business?.name ?? "QueueLess business", expiresAt: invitation.expiresAt.toISOString() };
};

export const acceptTeamInvitation = async (userId: string, token: string, requestId?: string): Promise<AcceptedTeamInvitationResult> => {
  const user = await User.findById(userId).select("email");
  if (!user) throw new ApiError(401, "Authentication is required.");
  const tokenHash = hashSecureToken(token);
  const session = await mongoose.startSession();
  let accepted: { membershipId: string; businessId: string; role: TeamRole; invitationId: string; invitedBy: string } | null = null;
  try {
    await session.withTransaction(async () => {
      const invitation = await TeamInvitation.findOne({ tokenHash, status: "PENDING", expiresAt: { $gt: new Date() } }).session(session);
      if (!invitation) throw new ApiError(404, "This invitation is invalid or has expired.", [], "TEAM_INVITATION_UNAVAILABLE");
      if (user.email.trim().toLowerCase() !== invitation.email.trim().toLowerCase()) throw new ApiError(403, "Sign in with the email address that received this invitation.", [], "TEAM_INVITATION_EMAIL_MISMATCH");
      const existing = await BusinessMembership.findOne({ businessId: invitation.businessId, userId }).session(session);
      if (existing?.status === "ACTIVE") throw new ApiError(409, "You already belong to this business.", [], "TEAM_MEMBER_EXISTS");
      if (existing) {
        existing.role = invitation.role;
        existing.status = "ACTIVE";
        existing.queueIds = invitation.queueIds;
        existing.serviceIds = invitation.serviceIds;
        existing.invitedBy = invitation.invitedBy;
        existing.joinedAt = new Date();
        existing.suspendedAt = undefined;
        existing.removedAt = undefined;
        await existing.save({ session });
        accepted = { membershipId: existing._id.toString(), businessId: invitation.businessId.toString(), role: invitation.role, invitationId: invitation._id.toString(), invitedBy: invitation.invitedBy.toString() };
      } else {
        const [membership] = await BusinessMembership.create([{ businessId: invitation.businessId, userId, role: invitation.role, status: "ACTIVE", invitedBy: invitation.invitedBy, queueIds: invitation.queueIds, serviceIds: invitation.serviceIds, joinedAt: new Date() }], { session });
        accepted = { membershipId: membership._id.toString(), businessId: invitation.businessId.toString(), role: invitation.role, invitationId: invitation._id.toString(), invitedBy: invitation.invitedBy.toString() };
      }
      invitation.status = "ACCEPTED";
      invitation.acceptedAt = new Date();
      await invitation.save({ session });
      await TeamAudit.create([{ businessId: invitation.businessId, actorUserId: new Types.ObjectId(userId), actorMembershipId: accepted ? new Types.ObjectId(accepted.membershipId) : undefined, actorRole: invitation.role, action: "team.invitation.accepted", resourceType: "membership", resourceId: accepted?.membershipId, metadata: { email: invitation.email }, requestId }], { session });
    });
  } finally {
    await session.endSession();
  }
  if (!accepted) throw new ApiError(500, "Invitation acceptance could not be completed.");
  return accepted as AcceptedTeamInvitationResult;
};

export const declineTeamInvitation = async (userId: string, token: string) => {
  const user = await User.findById(userId).select("email");
  if (!user) throw new ApiError(401, "Authentication is required.");
  const invitation = await TeamInvitation.findOne({ tokenHash: hashSecureToken(token), status: "PENDING", expiresAt: { $gt: new Date() } });
  if (!invitation) throw new ApiError(404, "This invitation is unavailable.", [], "TEAM_INVITATION_UNAVAILABLE");
  if (invitation.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) throw new ApiError(403, "Sign in with the email address that received this invitation.", [], "TEAM_INVITATION_EMAIL_MISMATCH");
  invitation.status = "DECLINED";
  invitation.declinedAt = new Date();
  await invitation.save();
  return { declined: true };
};

export const updateTeamMemberRole = async (userId: string, membershipId: string, role: Exclude<TeamRole, "OWNER">, requestId?: string) => {
  const access = await getTeamAccess(userId);
  requireOwner(access);
  const member = await BusinessMembership.findOne({ _id: membershipId, businessId: access.business._id });
  if (!member || member.role === "OWNER") throw new ApiError(404, "Team member not found.", [], "TEAM_MEMBER_NOT_FOUND");
  member.role = role;
  await member.save();
  revokeBusinessMemberConnections(access.business._id.toString(), member.userId.toString());
  await recordAudit(access, userId, "team.member.role_changed", "membership", member._id.toString(), { role }, requestId);
  return toMembershipResponse(member);
};

export const updateTeamMemberStatus = async (userId: string, membershipId: string, status: "ACTIVE" | "SUSPENDED", requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.update");
  const member = await BusinessMembership.findOne({ _id: membershipId, businessId: access.business._id });
  if (!member || member.role === "OWNER") throw new ApiError(404, "Team member not found.", [], "TEAM_MEMBER_NOT_FOUND");
  if (access.role !== "OWNER" && member.role === "MANAGER") throw forbidden();
  member.status = status;
  member.suspendedAt = status === "SUSPENDED" ? new Date() : undefined;
  await member.save();
  revokeBusinessMemberConnections(access.business._id.toString(), member.userId.toString());
  await recordAudit(access, userId, status === "ACTIVE" ? "team.member.restored" : "team.member.suspended", "membership", member._id.toString(), { status }, requestId);
  return toMembershipResponse(member);
};

export const updateTeamMemberAssignments = async (userId: string, membershipId: string, queueIds: string[], serviceIds: string[], requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.assign");
  const member = await BusinessMembership.findOne({ _id: membershipId, businessId: access.business._id });
  if (!member || member.role === "OWNER") throw new ApiError(404, "Team member not found.", [], "TEAM_MEMBER_NOT_FOUND");
  if (access.role !== "OWNER" && member.role === "MANAGER") throw forbidden();
  await validateAssignments(access.business._id, queueIds, serviceIds);
  member.queueIds = [...new Set(queueIds)].map((id) => new Types.ObjectId(id));
  member.serviceIds = [...new Set(serviceIds)].map((id) => new Types.ObjectId(id));
  await member.save();
  revokeBusinessMemberConnections(access.business._id.toString(), member.userId.toString());
  await recordAudit(access, userId, "team.member.assignments_changed", "membership", member._id.toString(), { queueCount: member.queueIds.length, serviceCount: member.serviceIds.length }, requestId);
  return toMembershipResponse(member);
};

export const removeTeamMember = async (userId: string, membershipId: string, requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.remove");
  const member = await BusinessMembership.findOne({ _id: membershipId, businessId: access.business._id });
  if (!member || member.role === "OWNER") throw new ApiError(404, "Team member not found.", [], "TEAM_MEMBER_NOT_FOUND");
  member.status = "REMOVED";
  member.removedAt = new Date();
  await member.save();
  revokeBusinessMemberConnections(access.business._id.toString(), member.userId.toString());
  await recordAudit(access, userId, "team.member.removed", "membership", member._id.toString(), {}, requestId);
  return { removed: true, member: await toMembershipResponse(member) };
};

export const revokeTeamInvitation = async (userId: string, invitationId: string, requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.update");
  const invitation = await TeamInvitation.findOne({ _id: invitationId, businessId: access.business._id, status: "PENDING" });
  if (!invitation) throw new ApiError(404, "Pending invitation not found.", [], "TEAM_INVITATION_NOT_FOUND");
  invitation.status = "REVOKED";
  invitation.revokedAt = new Date();
  await invitation.save();
  await recordAudit(access, userId, "team.invitation.revoked", "invitation", invitation._id.toString(), {}, requestId);
  return { revoked: true };
};

export const resendTeamInvitation = async (userId: string, invitationId: string, requestId?: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.invite");
  const invitation = await TeamInvitation.findOne({ _id: invitationId, businessId: access.business._id, status: "PENDING" }).select("+tokenHash");
  if (!invitation || invitation.expiresAt.getTime() <= Date.now()) throw new ApiError(404, "Pending invitation not found.", [], "TEAM_INVITATION_NOT_FOUND");
  const previousTokenHash = invitation.tokenHash;
  const previousExpiresAt = invitation.expiresAt;
  const token = generateSecureToken();
  invitation.tokenHash = token.tokenHash;
  const nextExpiresAt = new Date(Date.now() + TEAM_CONFIG.INVITATION_EXPIRY_DAYS * 86_400_000);
  invitation.expiresAt = nextExpiresAt;
  await invitation.save();
  const inviteUrl = new URL("/team/invitation", env.CLIENT_URL);
  inviteUrl.searchParams.set("token", token.token);
  const html = baseEmailTemplate({ title: `Join ${access.business.name} on QueueLess`, firstName: invitation.email.split("@")[0], message: `${access.business.name} has resent your QueueLess team invitation as ${invitation.role.toLowerCase()}.`, buttonText: "Review invitation", buttonUrl: inviteUrl.toString(), notice: `This invitation expires in ${TEAM_CONFIG.INVITATION_EXPIRY_DAYS} days.` });
  let emailSent = false;
  try {
    await sendEmail({ to: invitation.email, subject: `Invitation to join ${access.business.name} on QueueLess`, html, text: `Review your QueueLess invitation: ${inviteUrl.toString()}` });
    emailSent = true;
  } catch (error) {
    console.error("Team invitation resend email delivery failed", error instanceof Error ? error.message : "Unknown delivery error");
    // A failed delivery must not invalidate the link the invitee already has.
    await TeamInvitation.updateOne(
      {
        _id: invitation._id,
        businessId: access.business._id,
        status: "PENDING",
        tokenHash: token.tokenHash,
      },
      {
        $set: {
          tokenHash: previousTokenHash,
          expiresAt: previousExpiresAt,
        },
      },
    );
  }
  await recordAudit(access, userId, "team.invitation.resent", "invitation", invitation._id.toString(), {}, requestId);
  return {
    resent: emailSent,
    emailSent,
    linkRotated: emailSent,
    expiresAt: (emailSent ? nextExpiresAt : previousExpiresAt).toISOString(),
  };
};

export const listTeamAudit = async (userId: string, page = 1, limit: number = TEAM_CONFIG.DEFAULT_PAGE_SIZE) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "audit.read");
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(TEAM_CONFIG.MAX_PAGE_SIZE, Math.max(1, limit));
  const filter = { businessId: access.business._id };
  const [items, total] = await Promise.all([
    TeamAudit.find(filter).sort({ occurredAt: -1, _id: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).populate("actorUserId", "firstName lastName email").lean(),
    TeamAudit.countDocuments(filter),
  ]);
  return { items: items.map((item) => ({ id: item._id.toString(), action: item.action, resourceType: item.resourceType, resourceId: item.resourceId ?? null, metadata: item.metadata, occurredAt: item.occurredAt.toISOString(), actor: item.actorUserId && typeof item.actorUserId === "object" ? { firstName: (item.actorUserId as { firstName?: string }).firstName, lastName: (item.actorUserId as { lastName?: string }).lastName, email: (item.actorUserId as { email?: string }).email } : null })), pagination: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) } };
};

export const getTeamRoles = async (userId: string) => {
  const access = await getTeamAccess(userId);
  requirePermission(access, "team.read");
  return Object.entries(ROLE_PERMISSIONS).map(([role, permissions]) => ({ role, permissions }));
};

export const getTeamContext = async (userId: string) => {
  const access = await getTeamAccess(userId);
  return {
    business: { id: access.business._id.toString(), name: access.business.name, isActive: access.business.isActive },
    role: access.role,
    membershipId: access.membership?._id.toString() ?? null,
    permissions: ROLE_PERMISSIONS[access.role],
    queueIds: access.membership?.queueIds.map(String) ?? [],
    serviceIds: access.membership?.serviceIds.map(String) ?? [],
  };
};

export const listBusinessWorkspaces = async (userId: string) => {
  const [ownedBusinesses, memberships] = await Promise.all([
    Business.find({ ownerId: userId, isActive: true }).select("_id name isActive").sort({ createdAt: 1 }).lean(),
    BusinessMembership.find({ userId, status: "ACTIVE" }).select("businessId role").lean(),
  ]);
  const memberBusinessIds = memberships.map((item) => item.businessId);
  const memberBusinesses = memberBusinessIds.length
    ? await Business.find({ _id: { $in: memberBusinessIds }, isActive: true }).select("_id name isActive").lean()
    : [];
  const ownedIds = new Set(ownedBusinesses.map((item) => item._id.toString()));
  return [
    ...ownedBusinesses.map((business) => ({ id: business._id.toString(), name: business.name, role: "OWNER" as const })),
    ...memberBusinesses.filter((business) => !ownedIds.has(business._id.toString())).map((business) => {
      const membership = memberships.find((item) => item.businessId.toString() === business._id.toString());
      return { id: business._id.toString(), name: business.name, role: membership?.role ?? "VIEWER" as const };
    }),
  ];
};

export const recordBusinessAudit = async (
  userId: string,
  businessId: string,
  action: string,
  resourceType: string,
  resourceId: string,
  metadata: Record<string, unknown>,
  requestId?: string,
): Promise<void> => {
  const access = await getTeamAccess(userId);
  if (access.business._id.toString() !== businessId) return;
  await recordAudit(access, userId, action, resourceType, resourceId, metadata, requestId);
};

export const getBusinessAccessForUser = getTeamAccess;

export const ensureOwnerMembership = async (businessId: Types.ObjectId, ownerId: Types.ObjectId) => BusinessMembership.findOneAndUpdate(
  { businessId, userId: ownerId },
  { $setOnInsert: { businessId, userId: ownerId, role: "OWNER", status: "ACTIVE", joinedAt: new Date(), queueIds: [], serviceIds: [] } },
  { upsert: true, new: true, setDefaultsOnInsert: true },
);
