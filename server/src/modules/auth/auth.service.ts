import { randomBytes } from "node:crypto";

import { ApiError } from "../../utils/api-error";

import { hashPassword, comparePassword } from "../../utils/password";

import {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  updateLastLogin,
} from "../users/user.service";

import { createSession } from "../sessions/session.service";

import { AUTH_MESSAGES } from "./auth.constants";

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

const toPublicUser = (user: PublicUserInput) => {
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

// Used to reduce timing differences between
// unknown-email and incorrect-password requests.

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
