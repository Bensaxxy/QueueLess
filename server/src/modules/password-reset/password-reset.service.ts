import mongoose from "mongoose";

import { env } from "../../config/env";

import { User } from "../users/user.model";

import { Session } from "../sessions/session.model";

import { PasswordReset } from "./password-reset.model";

import { sendPasswordResetEmail } from "../email/email.service";

import { generateSecureToken, hashSecureToken } from "../../utils/secure-token";

import { hashPassword, comparePassword } from "../../utils/password";

import { ApiError } from "../../utils/api-error";

import {
  PASSWORD_RESET_CONFIG,
  PASSWORD_RESET_MESSAGES,
} from "./password-reset.constants";

import type {
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./password-reset.validation";

// ========================================
// REQUEST PASSWORD RESET
// ========================================

export const requestPasswordReset = async (
  input: ForgotPasswordInput,
): Promise<void> => {
  const email = input.email.trim().toLowerCase();

  const user = await User.findOne({
    email,

    isActive: true,
  });

  // Do not reveal whether the account exists.

  if (!user) {
    return;
  }

  const { token, tokenHash } = generateSecureToken(
    PASSWORD_RESET_CONFIG.TOKEN_BYTES,
  );

  const expiresAt = new Date(
    Date.now() + PASSWORD_RESET_CONFIG.EXPIRES_IN_MINUTES * 60 * 1000,
  );

  // Replace any previous reset token.

  try {
    await PasswordReset.findOneAndUpdate(
      {
        userId: user._id,
      },

      {
        $set: {
          tokenHash,

          expiresAt,

          usedAt: null,
        },
      },

      {
        upsert: true,

        returnDocument: "after",

        runValidators: true,

        setDefaultsOnInsert: true,
      },
    );
  } catch (error) {
    // Handle a concurrent first-time upsert.

    if (
      !(
        error instanceof mongoose.mongo.MongoServerError &&
        error.code === 11000 &&
        error.keyPattern?.userId
      )
    ) {
      throw error;
    }

    await PasswordReset.updateOne(
      {
        userId: user._id,
      },

      {
        $set: {
          tokenHash,

          expiresAt,

          usedAt: null,
        },
      },

      {
        runValidators: true,
      },
    );
  }

  const resetUrl = new URL(
    "/reset-password",

    env.CLIENT_URL,
  );

  // Keep the token in the URL fragment
  // so it is not sent in HTTP request URLs.

  resetUrl.hash = new URLSearchParams({
    token,
  }).toString();

  try {
    const result = await sendPasswordResetEmail(
      user.email,

      {
        firstName: user.firstName,

        resetUrl: resetUrl.toString(),

        expiresInMinutes: PASSWORD_RESET_CONFIG.EXPIRES_IN_MINUTES,
      },
    );

    // Only expose test email previews
    // during local development.

    if (
      env.NODE_ENV === "development" &&
      env.EMAIL_MODE === "ethereal" &&
      result.previewUrl
    ) {
      console.log("Password reset email preview:", result.previewUrl);
    }
  } catch {
    // Remove only the token associated
    // with this failed delivery attempt.

    await PasswordReset.deleteOne({
      userId: user._id,

      tokenHash,

      usedAt: null,
    });

    // Do not log raw SMTP errors because
    // they may contain sensitive information.

    console.error("Password reset email delivery failed");

    // Preserve the generic public response.
  }
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetUserPassword = async (
  input: ResetPasswordInput,
): Promise<void> => {
  const tokenHash = hashSecureToken(input.token);

  // Preliminary validation before
  // performing expensive password hashing.

  const existingReset = await PasswordReset.findOne({
    tokenHash,

    usedAt: null,

    expiresAt: {
      $gt: new Date(),
    },
  });

  if (!existingReset) {
    throw new ApiError(
      400,

      PASSWORD_RESET_MESSAGES.INVALID_TOKEN,
    );
  }

  const passwordHash = await hashPassword(input.password);

  const databaseSession = await mongoose.startSession();

  try {
    await databaseSession.withTransaction(async () => {
      const now = new Date();

      // Atomically consume the token.
      // Only one request can succeed.

      const resetRecord = await PasswordReset.findOneAndUpdate(
        {
          tokenHash,

          usedAt: null,

          expiresAt: {
            $gt: now,
          },
        },

        {
          $set: {
            usedAt: now,
          },
        },

        {
          session: databaseSession,

          returnDocument: "after",
        },
      );

      if (!resetRecord) {
        throw new ApiError(
          400,

          PASSWORD_RESET_MESSAGES.INVALID_TOKEN,
        );
      }

      // Update the user's password.

      const existingUser = await User.findOne({
        _id: resetRecord.userId,

        isActive: true,
      })
        .select("+passwordHash")
        .session(databaseSession);

      if (!existingUser) {
        throw new ApiError(
          400,

          PASSWORD_RESET_MESSAGES.INVALID_TOKEN,
        );
      }

      if (await comparePassword(input.password, existingUser.passwordHash)) {
        throw new ApiError(400, PASSWORD_RESET_MESSAGES.PASSWORD_REUSE);
      }

      const user = await User.findOneAndUpdate(
        {
          _id: resetRecord.userId,

          isActive: true,
        },

        {
          $set: {
            passwordHash,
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

      if (!user) {
        throw new ApiError(
          400,

          PASSWORD_RESET_MESSAGES.INVALID_TOKEN,
        );
      }

      // Revoke all existing sessions.

      await Session.updateMany(
        {
          userId: user._id,

          isRevoked: false,
        },

        {
          $set: {
            isRevoked: true,

            revokedAt: now,

            revokedReason: PASSWORD_RESET_MESSAGES.SESSION_REVOCATION_REASON,
          },
        },

        {
          session: databaseSession,
        },
      );
    });
  } finally {
    await databaseSession.endSession();
  }
};
