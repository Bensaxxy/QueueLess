import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { User } from "../../users/user.model";

import { Session } from "../../sessions/session.model";

import { env } from "../../../config/env";

import { ApiError } from "../../../utils/api-error";

import { PASSWORD_MESSAGES, PASSWORD_ERROR_CODES } from "./password.constants";

import type { ChangePasswordInput } from "./password.validation";

export const changeAccountPassword = async (
  userId: string,
  sessionId: string,
  input: ChangePasswordInput,
) => {
  const user = await User.findById(userId).select("+passwordHash +authVersion");

  if (!user) {
    throw new ApiError(404, PASSWORD_MESSAGES.ACCOUNT_NOT_FOUND);
  }

  if (!user.isActive) {
    throw new ApiError(403, PASSWORD_MESSAGES.ACCOUNT_INACTIVE);
  }

  if (!user.isEmailVerified) {
    throw new ApiError(
      403,
      "Please verify your email address.",
      [],
      "EMAIL_NOT_VERIFIED",
    );
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    input.currentPassword,
    user.passwordHash,
  );

  if (!isCurrentPasswordValid) {
    throw new ApiError(
      400,
      PASSWORD_MESSAGES.INVALID_CURRENT_PASSWORD,
      [],
      PASSWORD_ERROR_CODES.INVALID_CURRENT_PASSWORD,
    );
  }

  const isPasswordReused = await bcrypt.compare(
    input.newPassword,
    user.passwordHash,
  );

  if (isPasswordReused) {
    throw new ApiError(
      400,
      PASSWORD_MESSAGES.PASSWORD_REUSED,
      [],
      PASSWORD_ERROR_CODES.PASSWORD_REUSED,
    );
  }

  const newPasswordHash = await bcrypt.hash(
    input.newPassword,
    env.BCRYPT_SALT_ROUNDS,
  );

  const expectedAuthVersion = user.authVersion ?? 0;

  const databaseSession = await mongoose.startSession();

  try {
    const result = await databaseSession.withTransaction(async () => {
      const now = new Date();

      const currentSession = await Session.findOneAndUpdate(
        {
          _id: sessionId,
          userId: user._id,
          isRevoked: false,
          expiresAt: { $gt: now },
          absoluteExpiresAt: { $gt: now },
        },
        {
          $set: {
            lastUsedAt: now,
          },
        },
        {
          session: databaseSession,
          returnDocument: "after",
        },
      );

      if (!currentSession) {
        throw new ApiError(
          401,
          "Your session has expired. Please sign in again.",
        );
      }

      const updatedUser = await User.findOneAndUpdate(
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
            passwordHash: newPasswordHash,
          },

          $inc: {
            authVersion: 1,
          },
        },
        {
          session: databaseSession,

          returnDocument: "after",

          runValidators: true,
        },
      );

      if (!updatedUser) {
        throw new ApiError(
          409,
          PASSWORD_MESSAGES.UPDATE_CONFLICT,
          [],
          PASSWORD_ERROR_CODES.UPDATE_CONFLICT,
        );
      }

      const revokedSessions = await Session.updateMany(
        {
          userId: user._id,

          isRevoked: false,
        },
        {
          $set: {
            isRevoked: true,

            revokedAt: now,

            revokedReason: "Account password changed.",
          },
        },
        {
          session: databaseSession,
        },
      );

      return {
        email: updatedUser.email,

        firstName: updatedUser.firstName,

        changedAt: now,

        revokedSessionCount: revokedSessions.modifiedCount,
      };
    });

    return result;
  } finally {
    await databaseSession.endSession();
  }
};
