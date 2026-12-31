import type { Request, Response } from "express";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import * as teamService from "./team.service";
import { createPersistentNotification, resolveBusinessNotificationIdentity } from "../notifications/notifications.service";
import { NOTIFICATION_TYPES } from "../notifications/notifications.constants";
import { Types } from "mongoose";

const userId = (req: Request): string => {
  if (!req.user?.userId) throw new ApiError(401, "Authentication is required.");
  return req.user.userId;
};

const send = (res: Response, message: string, data: unknown, status = 200): void => {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(new ApiResponse(status, message, data));
};

const requestId = (req: Request): string | undefined => req.get("x-request-id")?.slice(0, 100);
const routeId = (value: string | string[] | undefined): string => Array.isArray(value) ? value[0] ?? "" : value ?? "";

const notifyMember = async (member: { id: string; user: { id: string; email: string } | null }, businessId: string, title: string, message: string, event: string): Promise<void> => {
  if (!member.user || !Types.ObjectId.isValid(member.user.id) || !Types.ObjectId.isValid(businessId)) return;
  try {
    const eventId = `team-member:${member.id}:${event}:${Date.now()}`;
    await createPersistentNotification({
      identity: { recipientType: "business", recipientKey: `business:${member.user.id}`, recipientUserId: new Types.ObjectId(member.user.id), businessId: new Types.ObjectId(businessId), hasEmail: Boolean(member.user.email) },
      type: NOTIFICATION_TYPES.TEAM_MEMBER_UPDATED,
      category: "business_operations",
      priority: "normal",
      title,
      message,
      metadata: { membershipId: member.id, event },
      actionPath: "/dashboard",
      sourceEventId: eventId,
      dedupeKey: eventId,
    });
  } catch {
    // Membership changes remain successful if notification delivery is unavailable.
  }
};

export const teamController = {
  previewInvitation: async (req: Request, res: Response) => send(res, "Invitation retrieved.", await teamService.previewTeamInvitation(String(req.query.token ?? ""))),
  context: async (req: Request, res: Response) => send(res, "Business access context retrieved.", await teamService.getTeamContext(userId(req))),
  workspaces: async (req: Request, res: Response) => send(res, "Business workspaces retrieved.", await teamService.listBusinessWorkspaces(userId(req))),
  members: async (req: Request, res: Response) => send(res, "Team members retrieved.", await teamService.listTeamMembers(userId(req), { page: Number(req.query.page) || 1, limit: Number(req.query.limit) || 25, search: typeof req.query.search === "string" ? req.query.search.slice(0, 100) : undefined, role: typeof req.query.role === "string" ? req.query.role : undefined, status: typeof req.query.status === "string" ? req.query.status : undefined })),
  invitations: async (req: Request, res: Response) => send(res, "Team invitations retrieved.", await teamService.listTeamInvitations(userId(req))),
  createInvitation: async (req: Request, res: Response) => send(res, "Invitation created.", await teamService.createTeamInvitation(userId(req), req.body, requestId(req)), 201),
  acceptInvitation: async (req: Request, res: Response) => {
    const accepted = await teamService.acceptTeamInvitation(userId(req), req.body.token, requestId(req));
    try {
      const identity = await resolveBusinessNotificationIdentity(accepted.invitedBy);
      await createPersistentNotification({
        identity,
        type: NOTIFICATION_TYPES.TEAM_MEMBER_JOINED,
        category: "business_operations",
        priority: "normal",
        title: "A team member joined",
        message: `A team member accepted your invitation as ${accepted.role.toLowerCase()}.`,
        metadata: { role: accepted.role, membershipId: accepted.membershipId },
        actionPath: "/dashboard/team",
        sourceEventId: `team-invitation:${accepted.invitationId}:accepted`,
        dedupeKey: `team-invitation:${accepted.invitationId}:accepted:${accepted.invitedBy}`,
      });
    } catch {
      // Invitation acceptance is committed; notification failure does not undo it.
    }
    send(res, "Invitation accepted.", { membershipId: accepted.membershipId, businessId: accepted.businessId, role: accepted.role });
  },
  declineInvitation: async (req: Request, res: Response) => send(res, "Invitation declined.", await teamService.declineTeamInvitation(userId(req), req.body.token)),
  role: async (req: Request, res: Response) => {
    const actorId = userId(req);
    const member = await teamService.updateTeamMemberRole(actorId, routeId(req.params.membershipId), req.body.role, requestId(req));
    const context = await teamService.getTeamContext(actorId);
    await notifyMember(member, context.business.id, "Your team role changed", `Your QueueLess team role was changed to ${member.role.toLowerCase()}.`, "role_changed");
    send(res, "Team member role updated.", member);
  },
  status: async (req: Request, res: Response) => {
    const actorId = userId(req);
    const member = await teamService.updateTeamMemberStatus(actorId, routeId(req.params.membershipId), req.body.status, requestId(req));
    const context = await teamService.getTeamContext(actorId);
    await notifyMember(member, context.business.id, member.status === "ACTIVE" ? "Your team access was restored" : "Your team access was paused", member.status === "ACTIVE" ? "You can use QueueLess business features again." : "Your QueueLess business access has been suspended. Contact the business owner if you need help.", `status_${member.status.toLowerCase()}`);
    send(res, "Membership status updated.", member);
  },
  assignments: async (req: Request, res: Response) => {
    const actorId = userId(req);
    const member = await teamService.updateTeamMemberAssignments(actorId, routeId(req.params.membershipId), req.body.queueIds, req.body.serviceIds, requestId(req));
    const context = await teamService.getTeamContext(actorId);
    await notifyMember(member, context.business.id, "Your queue assignments changed", "Your assigned queues or services were updated.", "assignments_changed");
    send(res, "Team member assignments updated.", member);
  },
  remove: async (req: Request, res: Response) => {
    const actorId = userId(req);
    const context = await teamService.getTeamContext(actorId);
    const memberId = routeId(req.params.membershipId);
    const result = await teamService.removeTeamMember(actorId, memberId, requestId(req));
    if (result.member) await notifyMember(result.member, context.business.id, "Your business access was removed", "You no longer have access to this QueueLess business.", "removed");
    send(res, "Team member removed.", { removed: result.removed });
  },
  revokeInvitation: async (req: Request, res: Response) => send(res, "Invitation cancelled.", await teamService.revokeTeamInvitation(userId(req), routeId(req.params.invitationId), requestId(req))),
  resendInvitation: async (req: Request, res: Response) => send(res, "Invitation resent.", await teamService.resendTeamInvitation(userId(req), routeId(req.params.invitationId), requestId(req))),
  roles: async (req: Request, res: Response) => send(res, "Team roles retrieved.", await teamService.getTeamRoles(userId(req))),
  audit: async (req: Request, res: Response) => send(res, "Business activity retrieved.", await teamService.listTeamAudit(userId(req), Number(req.query.page) || 1, Number(req.query.limit) || 25)),
};
