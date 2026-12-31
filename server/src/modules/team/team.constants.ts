export const TEAM_ROLES = ["OWNER", "MANAGER", "STAFF", "VIEWER"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export const MEMBERSHIP_STATUSES = ["ACTIVE", "SUSPENDED", "REMOVED"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const INVITATION_STATUSES = ["PENDING", "ACCEPTED", "DECLINED", "EXPIRED", "REVOKED"] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const TEAM_PERMISSIONS = {
  BUSINESS_READ: "business.read",
  BUSINESS_UPDATE: "business.update",
  TEAM_READ: "team.read",
  TEAM_INVITE: "team.invite",
  TEAM_UPDATE: "team.update",
  TEAM_REMOVE: "team.remove",
  TEAM_ASSIGN: "team.assign",
  TEAM_ROLES_MANAGE: "team.roles.manage",
  QUEUES_READ: "queues.read",
  QUEUES_CREATE: "queues.create",
  QUEUES_UPDATE: "queues.update",
  QUEUES_STATUS_MANAGE: "queues.status.manage",
  QUEUES_ARCHIVE: "queues.archive",
  QUEUES_EXECUTE: "queues.execute",
  TICKETS_READ: "tickets.read",
  TICKETS_CALL: "tickets.call",
  TICKETS_START: "tickets.start",
  TICKETS_COMPLETE: "tickets.complete",
  TICKETS_SKIP: "tickets.skip",
  TICKETS_REQUEUE: "tickets.requeue",
  TICKETS_CANCEL: "tickets.cancel",
  SERVICES_READ: "services.read",
  SERVICES_CREATE: "services.create",
  SERVICES_UPDATE: "services.update",
  SERVICES_STATUS_MANAGE: "services.status.manage",
  SERVICES_DELETE: "services.delete",
  CUSTOMERS_READ: "customers.read",
  ANALYTICS_READ: "analytics.read",
  AUDIT_READ: "audit.read",
} as const;

export type TeamPermission = (typeof TEAM_PERMISSIONS)[keyof typeof TEAM_PERMISSIONS];

const OWNER_PERMISSIONS = Object.values(TEAM_PERMISSIONS) as TeamPermission[];
const MANAGER_PERMISSIONS: TeamPermission[] = [
  "business.read", "team.read", "team.invite", "team.update", "team.assign",
  "queues.read", "queues.create", "queues.update", "queues.status.manage", "queues.archive", "queues.execute",
  "tickets.read", "tickets.call", "tickets.start", "tickets.complete", "tickets.skip", "tickets.requeue", "tickets.cancel",
  "services.read", "services.create", "services.update", "services.status.manage", "customers.read", "analytics.read",
];
const STAFF_PERMISSIONS: TeamPermission[] = [
  "business.read", "queues.read", "queues.execute", "tickets.read", "tickets.call", "tickets.start",
  "tickets.complete", "tickets.skip", "tickets.requeue", "tickets.cancel", "services.read", "customers.read",
];
const VIEWER_PERMISSIONS: TeamPermission[] = [
  "business.read", "queues.read", "tickets.read", "services.read", "customers.read",
];

export const ROLE_PERMISSIONS: Readonly<Record<TeamRole, readonly TeamPermission[]>> = {
  OWNER: OWNER_PERMISSIONS,
  MANAGER: MANAGER_PERMISSIONS,
  STAFF: STAFF_PERMISSIONS,
  VIEWER: VIEWER_PERMISSIONS,
};

export const TEAM_CONFIG = {
  INVITATION_EXPIRY_DAYS: 7,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE_SIZE: 25,
} as const;
