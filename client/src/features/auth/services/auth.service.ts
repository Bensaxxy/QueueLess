import type { ApiResponse } from "../../../types/api.types";
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../../../types/auth.types";
import api from "../../../services/api";

// ========================================
// REGISTER
// ========================================

export const registerAccount = async (
  credentials: RegisterCredentials,
): Promise<AuthUser> => {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/register",
    credentials,
  );

  return response.data.data.user;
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
// GET CURRENT USER
// ========================================

export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<ApiResponse<AuthResponse>>("/auth/me");

  return response.data.data.user;
};

// ========================================
// LOGOUT CURRENT DEVICE
// ========================================

export const logoutAccount = async (): Promise<void> => {
  await api.post<ApiResponse<null>>("/auth/logout");
};

// ========================================
// LOGOUT ALL DEVICES
// ========================================

export const logoutAllDevices = async (): Promise<void> => {
  await api.post<ApiResponse<null>>("/auth/logout-all");
};
