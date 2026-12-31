import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "../../middleware/auth.middleware";
import { businessWorkspaceContext } from "../../middleware/business-workspace.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/async-handler";
import { teamController } from "./team.controller";
import { inviteTeamMemberSchema, invitationTokenSchema, memberAssignmentsSchema, memberRoleSchema, memberStatusSchema } from "./team.validation";

const router = Router();
const invitationLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, statusCode: 429, message: "Too many invitation requests. Try again later.", errors: [] } });

router.get("/invitations/preview", asyncHandler(teamController.previewInvitation));
router.use(authenticate);
router.use(businessWorkspaceContext);
router.get("/workspaces", asyncHandler(teamController.workspaces));
router.get("/context", asyncHandler(teamController.context));
router.get("/members", asyncHandler(teamController.members));
router.get("/invitations", asyncHandler(teamController.invitations));
router.post("/invitations", invitationLimiter, validateBody(inviteTeamMemberSchema), asyncHandler(teamController.createInvitation));
router.post("/invitations/accept", invitationLimiter, validateBody(invitationTokenSchema), asyncHandler(teamController.acceptInvitation));
router.post("/invitations/decline", invitationLimiter, validateBody(invitationTokenSchema), asyncHandler(teamController.declineInvitation));
router.post("/invitations/:invitationId/resend", invitationLimiter, asyncHandler(teamController.resendInvitation));
router.delete("/invitations/:invitationId", asyncHandler(teamController.revokeInvitation));
router.patch("/members/:membershipId/role", validateBody(memberRoleSchema), asyncHandler(teamController.role));
router.patch("/members/:membershipId/status", validateBody(memberStatusSchema), asyncHandler(teamController.status));
router.patch("/members/:membershipId/assignments", validateBody(memberAssignmentsSchema), asyncHandler(teamController.assignments));
router.delete("/members/:membershipId", asyncHandler(teamController.remove));
router.get("/roles", asyncHandler(teamController.roles));
router.get("/activity", asyncHandler(teamController.audit));

export default router;
