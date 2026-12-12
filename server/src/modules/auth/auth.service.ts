import { randomBytes } from "node:crypto";

import type { HydratedDocument } from "mongoose";

import type { IUser } from "../users/user.model";

import {
  createUser,
  findUserByEmail,
  findUserByEmailWithPassword,
  findUserById,
} from "../users/user.service";

import {
  createSession,
  findSessionById,
  rotateSession,
  revokeSession,
  revokeAllUserSessions,
} from "../sessions/session.service";

import { hashPassword, comparePassword } from "../../utils/password";

import { verifyAccessToken, verifyRefreshToken } from "../../utils/token";

import { ApiError } from "../../utils/api-error";

import {
  AUTH_MESSAGES,
  AUTH_ERROR_CODES,
  SESSION_REVOCATION_REASONS,
} from "./auth.constants";

import type { RegisterInput, LoginInput } from "./auth.validation";

import type { SessionMetadata } from "./auth.types";
import mongoose from "mongoose";

import { User } from "../users/user.model";

// ========================================
// PUBLIC USER
// ========================================

const toPublicUser = (user: HydratedDocument<IUser>) => {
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

let dummyPasswordHashPromise: Promise<string> | null = null;

const getDummyPasswordHash = (): Promise<string> => {
  if (!dummyPasswordHashPromise) {
    dummyPasswordHashPromise = hashPassword(
      randomBytes(32).toString("hex"),
    ).catch((error) => {
      dummyPasswordHashPromise = null;

      throw error;
    });
  }

  return dummyPasswordHashPromise;
};

// ========================================
// EMAIL VERIFICATION GUARD
// ========================================

const ensureEmailVerified = (user: HydratedDocument<IUser>): void => {
  if (!user.isEmailVerified) {
    throw new ApiError(
      403,
      AUTH_MESSAGES.EMAIL_NOT_VERIFIED,
      [],
      AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED,
    );
  }
};

// ========================================
// REGISTER
// ========================================

export const registerUser = async (input: RegisterInput) => {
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

  // Registration only creates an account.
  // No session or authentication tokens.

  return {
    user: toPublicUser(user),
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

  // Perform password comparison even when
  // the account does not exist.

  if (!user) {
    const dummyHash = await getDummyPasswordHash();

    await comparePassword(input.password, dummyHash);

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

  // Verification is checked only after
  // validating the user's credentials.

  ensureEmailVerified(user);

  const expectedAuthVersion = user.authVersion ?? 0;

  const databaseSession = await mongoose.startSession();

  try {
    const session = await databaseSession.withTransaction(async () => {
      const currentUser = await User.findOneAndUpdate(
        {
          _id: user._id,

          passwordHash: user.passwordHash,

          isActive: true,

          isEmailVerified: true,

          ...(expectedAuthVersion === 0
            ? {
                $or: [
                  { authVersion: 0 },
                  {
                    authVersion: {
                      $exists: false,
                    },
                  },
                ],
              }
            : {
                authVersion: expectedAuthVersion,
              }),
        },
        {
          $set: {
            lastLoginAt: new Date(),
          },
        },
        {
          session: databaseSession,

          returnDocument: "after",
        },
      );

      if (!currentUser) {
        throw new ApiError(
          401,
          "Your credentials have changed. Please sign in again.",
        );
      }

      // Keep the exact first argument from
      // your existing createSession call.
      // Add databaseSession as the second argument.

      return createSession(
        {
          userId: currentUser._id.toString(),
          role: currentUser.role,
          ...metadata,
        },
        databaseSession,
      );
    });

    // Preserve your existing login response.
    return {
      user: toPublicUser(user),
      ...session,
    };
  } finally {
    await databaseSession.endSession();
  }
};

// ========================================
// REFRESH AUTHENTICATION SESSION
// ========================================

export const refreshUserSession = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);

  const user = await findUserById(payload.sub);

  if (!user) {
    await revokeSession(
      payload.sessionId,
      SESSION_REVOCATION_REASONS.ACCOUNT_NOT_FOUND,
    );

    throw new ApiError(401, AUTH_MESSAGES.INVALID_REFRESH_TOKEN);
  }

  if (!user.isActive) {
    await revokeAllUserSessions(
      user._id.toString(),
      SESSION_REVOCATION_REASONS.ACCOUNT_DISABLED,
    );

    throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  // Previously issued sessions must not
  // bypass mandatory email verification.

  if (!user.isEmailVerified) {
    await revokeAllUserSessions(
      user._id.toString(),
      SESSION_REVOCATION_REASONS.EMAIL_NOT_VERIFIED,
    );

    ensureEmailVerified(user);
  }

  const session = await rotateSession({
    sessionId: payload.sessionId,

    userId: payload.sub,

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
// CURRENT USER
// ========================================

export const getCurrentUser = async (userId: string) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new ApiError(401, AUTH_MESSAGES.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw new ApiError(403, AUTH_MESSAGES.ACCOUNT_DISABLED);
  }

  ensureEmailVerified(user);

  return toPublicUser(user);
};

// ========================================
// LOGOUT TYPES
// ========================================

interface LogoutInput {
  accessToken?: string;

  refreshToken?: string;
}

interface LogoutTokenPayload {
  sub: string;

  sessionId: string;
}

// ========================================
// EXTRACT LOGOUT TOKEN PAYLOAD
// ========================================

const getLogoutTokenPayload = (
  token: string,

  type: "access" | "refresh",
): LogoutTokenPayload | null => {
  try {
    const payload =
      type === "access" ? verifyAccessToken(token) : verifyRefreshToken(token);

    return {
      sub: payload.sub,

      sessionId: payload.sessionId,
    };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 401) {
      return null;
    }

    throw error;
  }
};

// ========================================
// LOGOUT
// ========================================

export const logoutUser = async (input: LogoutInput): Promise<void> => {
  const payloads: LogoutTokenPayload[] = [];

  if (input.accessToken) {
    const payload = getLogoutTokenPayload(input.accessToken, "access");

    if (payload) {
      payloads.push(payload);
    }
  }

  if (input.refreshToken) {
    const payload = getLogoutTokenPayload(input.refreshToken, "refresh");

    if (payload) {
      payloads.push(payload);
    }
  }

  const processedSessions = new Set<string>();

  for (const payload of payloads) {
    const key = `${payload.sub}:${payload.sessionId}`;

    if (processedSessions.has(key)) {
      continue;
    }

    processedSessions.add(key);

    const session = await findSessionById(payload.sessionId);

    if (!session) {
      continue;
    }

    if (session.userId.toString() !== payload.sub) {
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
