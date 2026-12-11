import { randomBytes } from "node:crypto";

import { ApiError } from "../../utils/api-error";

import { hashPassword, comparePassword } from "../../utils/password";

import { verifyAccessToken, verifyRefreshToken } from "../../utils/token";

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
  revokeAllUserSessions,
} from "../sessions/session.service";

import { AUTH_MESSAGES, SESSION_REVOCATION_REASONS } from "./auth.constants";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type { SessionMetadata } from "./auth.types";

import type { UserRole } from "../../types/enums";
import { User } from "../users/user.model";
import mongoose from "mongoose";
import { Session } from "../sessions/session.model";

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

interface LogoutInput {
  accessToken?: string;
  refreshToken?: string;
}

interface LogoutTokenPayload {
  sub: string;
  sessionId: string;
}

// ========================================
// PUBLIC USER RESPONSE
// ========================================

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

// ========================================
// DUMMY PASSWORD HASH
// ========================================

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

  metadata?: SessionMetadata
) => {
  const user =
    await findUserByEmailWithPassword(
      input.email
    );

  if (!user) {
    const dummyHash =
      await getDummyPasswordHash();

    await comparePassword(
      input.password,

      dummyHash
    );

    throw new ApiError(
      401,

      AUTH_MESSAGES.INVALID_CREDENTIALS
    );
  }

  const isPasswordValid =
    await comparePassword(
      input.password,

      user.passwordHash
    );

  if (!isPasswordValid) {
    throw new ApiError(
      401,

      AUTH_MESSAGES.INVALID_CREDENTIALS
    );
  }

  if (!user.isActive) {
    throw new ApiError(
      403,

      AUTH_MESSAGES.ACCOUNT_DISABLED
    );
  }

  const expectedAuthVersion =
    user.authVersion ?? 0;

  const databaseSession =
    await mongoose.startSession();

  try {
    const result =
      await databaseSession.withTransaction(
        async () => {
          // Ensure the password has not changed
          // since it was originally validated.

          const versionFilter =
            expectedAuthVersion === 0
              ? {
                  $or: [
                    {
                      authVersion: 0,
                    },
                    {
                      authVersion: {
                        $exists: false,
                      },
                    },
                  ],
                }
              : {
                  authVersion:
                    expectedAuthVersion,
                };

          const currentUser =
            await User.findOneAndUpdate(
              {
                _id: user._id,

                isActive: true,

                passwordHash:
                  user.passwordHash,

                ...versionFilter,
              },

              {
                $set: {
                  lastLoginAt: new Date(),
                },
              },

              {
                session: databaseSession,

                returnDocument: "after",
              }
            );

          if (!currentUser) {
            throw new ApiError(
              401,

              AUTH_MESSAGES.INVALID_CREDENTIALS
            );
          }

          const session =
            await createSession(
              {
                userId:
                  currentUser._id.toString(),

                role: currentUser.role,

                metadata,
              },

              databaseSession
            );

          return {
            user: toPublicUser(currentUser),

            sessionId: session.sessionId,

            tokens: session.tokens,

            refreshMaxAge:
              session.refreshMaxAge,
          };
        }
      );

    return result;
  } finally {
    await databaseSession.endSession();
  }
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
// GET CURRENT USER
// ========================================

export const getCurrentUser = async (userId: string) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  return toPublicUser(user);
};

// ========================================
// VERIFY LOGOUT TOKEN
// ========================================

const getLogoutTokenPayload = (
  token: string,
  type: "access" | "refresh",
): LogoutTokenPayload | null => {
  try {
    if (type === "refresh") {
      return verifyRefreshToken(token);
    }

    return verifyAccessToken(token);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      return null;
    }

    throw error;
  }
};

// ========================================
// LOGOUT CURRENT SESSION
// ========================================

export const logoutUser = async (input: LogoutInput): Promise<void> => {
  const payloads: LogoutTokenPayload[] = [];

  if (input.refreshToken) {
    const payload = getLogoutTokenPayload(input.refreshToken, "refresh");

    if (payload) {
      payloads.push(payload);
    }
  }

  if (input.accessToken) {
    const payload = getLogoutTokenPayload(input.accessToken, "access");

    if (payload) {
      payloads.push(payload);
    }
  }

  const processedSessions = new Set<string>();

  for (const payload of payloads) {
    const sessionKey = `${payload.sub}:${payload.sessionId}`;

    if (processedSessions.has(sessionKey)) {
      continue;
    }

    processedSessions.add(sessionKey);

    const session = await findSessionById(payload.sessionId);

    if (!session || session.userId.toString() !== payload.sub) {
      continue;
    }

    await revokeSession(payload.sessionId, SESSION_REVOCATION_REASONS.LOGOUT);
  }
};

// ========================================
// LOGOUT ALL DEVICES
// ========================================

export const logoutAllDevices = async (userId: string): Promise<void> => {
  await revokeAllUserSessions(userId, SESSION_REVOCATION_REASONS.LOGOUT_ALL);
};
