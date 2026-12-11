import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  ForgotPasswordFormValues,
  ResetPasswordCredentials,
} from "../schemas/password-reset.schema";

// ========================================
// REQUEST PASSWORD RESET
// ========================================

export const requestPasswordReset = async (
  credentials: ForgotPasswordFormValues,
): Promise<string> => {
  const response = await api.post<ApiResponse<null>>(
    "/auth/forgot-password",

    credentials,
  );

  return response.data.message;
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetPassword = async (
  credentials: ResetPasswordCredentials,
): Promise<string> => {
  const response = await api.post<ApiResponse<null>>(
    "/auth/reset-password",

    credentials,
  );

  return response.data.message;
};
