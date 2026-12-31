export type UserRole = "BUSINESS_OWNER" | "ADMIN";

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: AuthUser;
}

export interface RegisterResponse {
  user: AuthUser;
  requiresEmailVerification: boolean;
  verificationEmailSent: boolean;
}

export interface CheckEmailNavigationState {
  email: string;
  verificationEmailSent?: boolean;
  returnTo?: string;
}

export interface LoginNavigationState {
  emailVerified?: boolean;
  email?: string;
  returnTo?: string;
}
