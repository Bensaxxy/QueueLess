export type TeamRole = "OWNER" | "MANAGER" | "STAFF" | "VIEWER";
export type TeamMemberStatus = "ACTIVE" | "SUSPENDED" | "REMOVED";
export type TeamInvitationStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED" | "REVOKED";

export interface BusinessWorkspaceOption {
  id: string;
  name: string;
  role: TeamRole;
}

export interface TeamContext {
  business: { id: string; name: string; isActive: boolean };
  role: TeamRole;
  membershipId: string | null;
  permissions: string[];
  queueIds: string[];
  serviceIds: string[];
}

export interface TeamMember {
  id: string;
  user: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null } | null;
  role: TeamRole;
  status: TeamMemberStatus;
  queueIds: string[];
  serviceIds: string[];
  joinedAt: string | null;
  suspendedAt: string | null;
  removedAt: string | null;
  createdAt: string;
}

export interface TeamInvitation {
  id: string;
  email: string;
  role: Exclude<TeamRole, "OWNER">;
  status: TeamInvitationStatus;
  queueIds: string[];
  serviceIds: string[];
  expiresAt: string;
  createdAt: string;
  invitedBy: { firstName?: string; lastName?: string } | null;
}

export interface TeamMembersResponse {
  members: TeamMember[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  business: { id: string; name: string };
  role: TeamRole;
  permissions: string[];
}

export interface TeamAuditResponse {
  items: { id: string; action: string; resourceType: string; resourceId: string | null; metadata: Record<string, unknown>; occurredAt: string; actor: { firstName?: string; lastName?: string; email?: string } | null }[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
