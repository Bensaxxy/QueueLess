import { randomBytes } from "node:crypto";

import { ApiError } from "../../utils/api-error";

import { hashPassword, comparePassword } from "../../utils/password";

import { verifyRefreshToken } from "../../utils/token";

import {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserById,
  updateLastLogin,
} from "../users/user.service";

import {
  createSession,
  rotateSession,
  findSessionById,
  revokeSession,
} from "../sessions/session.service";

import { AUTH_MESSAGES, SESSION_REVOCATION_REASONS } from "./auth.constants";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type { SessionMetadata } from "./auth.types";

import type { UserRole } from "../../types/enums";

interface PublicUserInput {
  _id: {
    toString(): string;
  };

  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const toPublicUser = (user: PublicUserInput) => {
  return {
    id: user._id.toString(),

    firstName: user.firstName,

    lastName: user.lastName,

    email: user.email,

    role: user.role,

    avatarUrl: user.avatarUrl ?? null,

    isActive: user.isActive,

    isEmailVerified: user.isEmailVerified,

    createdAt: user.createdAt,

    updatedAt: user.updatedAt,
  };
};

let dummyPasswordHash: Promise<string> | undefined;

const getDummyPasswordHash = (): Promise<string> => {
  if (!dummyPasswordHash) {
    dummyPasswordHash = hashPassword(randomBytes(32).toString("hex"));
  }

  return dummyPasswordHash;
};

// ========================================
// REGISTER
// ========================================

export const registerUser = async (
  input: RegisterInput,
  metadata?: SessionMetadata,
) => {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);

  const user = await createUser({
    firstName: input.firstName,

    lastName: input.lastName,

    email: input.email,

    passwordHash,
  });

  const session = await createSession({
    userId: user._id.toString(),

    role: user.role,

    metadata,
  });

  return {
    user: toPublicUser(user),

    sessionId: session.sessionId,

    tokens: session.tokens,

    refreshMaxAge: session.refreshMaxAge,
  };
};

// ========================================
// LOGIN
// ========================================

export const loginUser = async (
  input: LoginInput,
  metadata?: SessionMetadata,
) => {
  const user = await findUserByEmailWithPassword(input.email);

  if (!user) {
    await comparePassword(input.password, await getDummyPasswordHash());

    throw new ApiError(401, AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  const isPasswordValid = await comparePassword(
    input.password,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new ApiError(401, AUTH_MESSAGES.INVALID_CREDENTIALS);
  }

  if (!user.isActive) {
    throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  await updateLastLogin(user._id);

  const session = await createSession({
    userId: user._id.toString(),

    role: user.role,

    metadata,
  });

  return {
    user: toPublicUser(user),

    sessionId: session.sessionId,

    tokens: session.tokens,

    refreshMaxAge: session.refreshMaxAge,
  };
};

// ========================================
// REFRESH AUTHENTICATION TOKENS
// ========================================

export const refreshUserSession = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);

  const user = await findUserById(payload.sub);

  if (!user) {
    await revokeSession(
      payload.sessionId,
      SESSION_REVOCATION_REASONS.ACCOUNT_NOT_FOUND,
    );

    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  if (!user.isActive) {
    await revokeSession(
      payload.sessionId,
      SESSION_REVOCATION_REASONS.ACCOUNT_DISABLED,
    );

    throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  const session = await rotateSession({
    sessionId: payload.sessionId,

    userId: user._id.toString(),

    role: user.role,

    currentRefreshToken: refreshToken,
  });

  return {
    user: toPublicUser(user),

    sessionId: session.sessionId,

    tokens: session.tokens,

    refreshMaxAge: session.refreshMaxAge,
  };
};

// ========================================
// LOGOUT
// ========================================

export const logoutUser = async (refreshToken?: string): Promise<void> => {
  if (!refreshToken) {
    return;
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      // Invalid or expired tokens cannot
      // authenticate a session.
      return;
    }

    throw error;
  }

  const session = await findSessionById(payload.sessionId);

  if (!session || session.userId.toString() !== payload.sub) {
    return;
  }

  await revokeSession(payload.sessionId, SESSION_REVOCATION_REASONS.LOGOUT);
};
