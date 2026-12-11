import {
  authHttpClient,
} from "../../../services/refresh.service";

import type {
  ApiResponse,
} from "../../../types/api.types";

export interface VerifyEmailResponse {
  isEmailVerified: boolean;
  requiresLogin: boolean;
}

// ========================================
// VERIFY EMAIL
// ========================================

export const verifyEmailAddress = async (
  token: string
): Promise<
  ApiResponse<VerifyEmailResponse>
> => {
  const response =
    await authHttpClient.post<
      ApiResponse<VerifyEmailResponse>
    >("/auth/verify-email", {
      token,
    });

  return response.data;
};

// ========================================
// RESEND VERIFICATION
// ========================================

export const resendVerificationEmail =
  async (
    email: string
  ): Promise<ApiResponse<null>> => {
    const response =
      await authHttpClient.post<
        ApiResponse<null>
      >("/auth/resend-verification", {
        email: email.trim().toLowerCase(),
      });

    return response.data;
  };