import type { AuthenticatedUser } from "../modules/auth/auth.types";
import type { TeamPermission, TeamRole } from "../modules/team/team.constants";

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;

      businessAccess?: {
        businessId: string;
        role: TeamRole;
        membershipId: string | null;
        queueIds: string[];
        serviceIds: string[];
        permissions: readonly TeamPermission[];
      };
    }
  }
}

export {};
