import type { AuthUser } from "../../auth/types/auth.types";

export type AccountProfile = AuthUser;

export interface UpdateAccountProfilePayload {
  firstName?: string;

  lastName?: string;
}

export interface AccountProfileResponse {
  user: AccountProfile;
}
