import api from "../../../services/api";
import type { ApiResponse } from "../../../types/api.types";

import type {
  AuthUser,
  AuthResponse,
  RegisterResponse,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth.types";

// ========================================
// REGISTER
// ========================================

export const registerAccount = async (
  credentials: RegisterCredentials,
): Promise<RegisterResponse> => {
  let invitationToken: string | undefined;
  try {
    invitationToken = sessionStorage.getItem("queueless.team.invitationToken") ?? undefined;
  } catch {
    invitationToken = undefined;
  }
  const response = await api.post<ApiResponse<RegisterResponse>>(
    "/auth/register",
    invitationToken ? { ...credentials, invitationToken } : credentials,
  );

  return response.data.data;
};

// ========================================
// LOGIN
// ========================================

export const loginAccount = async (
  credentials: LoginCredentials,
): Promise<AuthUser> => {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    credentials,
  );

  return response.data.data.user;
};

// ========================================
// CURRENT USER
// ========================================

export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<ApiResponse<AuthResponse>>("/auth/me");

  return response.data.data.user;
};

// ========================================
// LOGOUT
// ========================================

export const logoutAccount = async (): Promise<void> => {
  await api.post("/auth/logout");
};

// ========================================
// LOGOUT ALL DEVICES
// ========================================

export const logoutAllDevices = async (): Promise<void> => {
  await api.post("/auth/logout-all");
};
