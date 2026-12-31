import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { ApiError } from "../utils/api-error";
import { Business } from "../modules/businesses/business.model";
import { BusinessMembership } from "../modules/team/business-membership.model";
import { ROLE_PERMISSIONS, type TeamPermission, type TeamRole } from "../modules/team/team.constants";
import { Queue } from "../modules/queues/queue.model";
import { Service } from "../modules/services/service.model";
import { runInBusinessWorkspace } from "../modules/team/business-workspace-context";

const resolveAccess = async (userId: string, requestedBusinessId?: string) => {
  const owner = await Business.findOne({ ownerId: userId, isActive: true }).select("_id");
  if (owner && (!requestedBusinessId || owner._id.toString() === requestedBusinessId)) {
    return { businessId: owner._id, role: "OWNER" as TeamRole, membershipId: null, queueIds: [] as string[], serviceIds: [] as string[] };
  }
  const filter: Record<string, unknown> = { userId, status: "ACTIVE" };
  if (requestedBusinessId) filter.businessId = requestedBusinessId;
  const memberships = await BusinessMembership.find(filter).limit(2).lean();
  if (memberships.length !== 1) {
    if (memberships.length > 1) throw new ApiError(409, "Choose a business workspace before continuing.", [], "BUSINESS_SELECTION_REQUIRED");
    throw new ApiError(403, "An active business membership is required.", [], "BUSINESS_MEMBERSHIP_REQUIRED");
  }
  const membership = memberships[0];
  const business = await Business.findOne({ _id: membership.businessId, isActive: true }).select("_id");
  if (!business) throw new ApiError(403, "This business is unavailable.", [], "BUSINESS_INACTIVE");
  return { businessId: membership.businessId, role: membership.role, membershipId: membership._id.toString(), queueIds: membership.queueIds.map(String), serviceIds: membership.serviceIds.map(String) };
};

export const requireBusinessPermission = (permission: TeamPermission, resource?: "queue" | "service"): RequestHandler => async (req, _res, next) => {
  try {
    if (!req.user?.userId) throw new ApiError(401, "Authentication is required.");
    const requestedBusinessId = req.get("x-business-id");
    if (requestedBusinessId && !Types.ObjectId.isValid(requestedBusinessId)) throw new ApiError(400, "Invalid business identifier.");
    const access = await resolveAccess(req.user.userId, requestedBusinessId);
    const permissions = ROLE_PERMISSIONS[access.role];
    if (!permissions.includes(permission)) throw new ApiError(403, "You do not have permission to perform this operation.", [], "BUSINESS_PERMISSION_DENIED");
    const resourceId = resource === "queue" ? req.params.queueId : resource === "service" ? req.params.serviceId : undefined;
    if (resourceId && access.role !== "OWNER") {
      const resourceDoc = resource === "queue"
        ? await Queue.findOne({ _id: resourceId, businessId: access.businessId }).select("_id").lean()
        : await Service.findOne({ _id: resourceId, businessId: access.businessId }).select("_id").lean();
      const assignmentIds = resource === "queue" ? access.queueIds : access.serviceIds;
      if (!resourceDoc || !assignmentIds.includes(resourceDoc._id.toString())) throw new ApiError(403, "This resource is not assigned to your membership.", [], "RESOURCE_ASSIGNMENT_REQUIRED");
    }
    req.businessAccess = { businessId: access.businessId.toString(), role: access.role, membershipId: access.membershipId, queueIds: access.queueIds, serviceIds: access.serviceIds, permissions };
    runInBusinessWorkspace(access.businessId.toString(), () => next());
  } catch (error) {
    next(error);
  }
};
