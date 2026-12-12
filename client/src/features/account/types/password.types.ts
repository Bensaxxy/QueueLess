export interface ChangePasswordPayload {
  currentPassword: string;

  newPassword: string;

  confirmPassword: string;
}

export interface ChangePasswordResponse {
  requiresLogin: boolean;

  revokedSessionCount: number;
}
