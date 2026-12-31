import mongoose from "mongoose";

import { env } from "../../config/env";

import { User } from "../users/user.model";

import { Session } from "../sessions/session.model";

import { EmailVerification } from "./email-verification.model";

import {
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../email/email.service";

import { generateSecureToken, hashSecureToken } from "../../utils/secure-token";

import { ApiError } from "../../utils/api-error";

import {
  EMAIL_VERIFICATION_CONFIG,
  EMAIL_VERIFICATION_MESSAGES,
} from "./email-verification.constants";

import type {
  VerifyEmailInput,
  ResendVerificationInput,
} from "./email-verification.validation";

interface VerificationRequestResult {
  alreadyVerified: boolean;

  message: string;
}

// ========================================
// REQUEST VERIFICATION EMAIL
// ========================================

export const requestEmailVerification = async (
  userId: string,
  invitationToken?: string,
): Promise<VerificationRequestResult> => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Your account has been disabled");
  }

  if (user.isEmailVerified) {
    return {
      alreadyVerified: true,

      message: EMAIL_VERIFICATION_MESSAGES.ALREADY_VERIFIED,
    };
  }

  const now = new Date();

  const cooldownThreshold = new Date(
    now.getTime() - EMAIL_VERIFICATION_CONFIG.RESEND_COOLDOWN_SECONDS * 1000,
  );

  const { token, tokenHash } = generateSecureToken(
    EMAIL_VERIFICATION_CONFIG.TOKEN_BYTES,
  );

  const expiresAt = new Date(
    now.getTime() + EMAIL_VERIFICATION_CONFIG.EXPIRES_IN_HOURS * 60 * 60 * 1000,
  );

  // Atomically enforce account cooldown.

  try {
    await EmailVerification.findOneAndUpdate(
      {
        userId: user._id,

        lastSentAt: {
          $lte: cooldownThreshold,
        },
      },

      {
        $set: {
          email: user.email,

          tokenHash,

          expiresAt,

          lastSentAt: now,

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
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000 &&
      error.keyPattern?.userId
    ) {
      throw new ApiError(
        429,

        EMAIL_VERIFICATION_MESSAGES.RESEND_COOLDOWN,
      );
    }

    throw error;
  }

  // Build verification URL.

  const verificationUrl = new URL("/verify-email", env.CLIENT_URL);

  verificationUrl.hash = new URLSearchParams({
    token,
    ...(invitationToken ? { invitationToken, returnTo: "/team/invitation" } : {}),
  }).toString();

  // Send verification email.

  try {
    const result = await sendVerificationEmail(
      user.email,

      {
        firstName: user.firstName,

        verificationUrl: verificationUrl.toString(),

        expiresInHours: EMAIL_VERIFICATION_CONFIG.EXPIRES_IN_HOURS,
      },
    );

    if (
      env.NODE_ENV === "development" &&
      env.EMAIL_MODE === "ethereal" &&
      result.previewUrl
    ) {
      console.log("Email verification preview:", result.previewUrl);
    }
  } catch {
    await EmailVerification.deleteOne({
      userId: user._id,

      tokenHash,

      usedAt: null,
    });

    console.error("Verification email delivery failed");

    throw new ApiError(
      503,

      EMAIL_VERIFICATION_MESSAGES.DELIVERY_FAILED,
    );
  }

  return {
    alreadyVerified: false,

    message: EMAIL_VERIFICATION_MESSAGES.EMAIL_SENT,
  };
};

// ========================================
// PUBLIC RESEND VERIFICATION
// ========================================

export const resendVerificationByEmail = async (
  input: ResendVerificationInput,
): Promise<void> => {
  const email = input.email.trim().toLowerCase();

  const user = await User.findOne({
    email,
  });

  // Do not disclose account existence
  // or verification status.

  if (!user || !user.isActive || user.isEmailVerified) {
    return;
  }

  try {
    await requestEmailVerification(user._id.toString());
  } catch (error) {
    if (
      error instanceof ApiError &&
      [403, 404, 429, 503].includes(error.statusCode)
    ) {
      return;
    }

    throw error;
  }
};

// ========================================
// VERIFY EMAIL ADDRESS
// ========================================

export const verifyUserEmail = async (
  input: VerifyEmailInput,
): Promise<void> => {
  const tokenHash = hashSecureToken(input.token);

  const databaseSession = await mongoose.startSession();

  try {
    const verifiedUser = await databaseSession.withTransaction(async () => {
      const now = new Date();

      // ========================================
      // CONSUME VERIFICATION TOKEN
      // ========================================

      const verificationRecord = await EmailVerification.findOneAndUpdate(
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

      if (!verificationRecord) {
        throw new ApiError(
          400,

          EMAIL_VERIFICATION_MESSAGES.INVALID_TOKEN,
        );
      }

      // ========================================
      // VERIFY USER ACCOUNT
      // ========================================

      const user = await User.findOneAndUpdate(
        {
          _id: verificationRecord.userId,

          email: verificationRecord.email,

          isActive: true,

          isEmailVerified: false,
        },

        {
          $set: {
            isEmailVerified: true,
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

          EMAIL_VERIFICATION_MESSAGES.INVALID_TOKEN,
        );
      }

      // ========================================
      // REVOKE PREVIOUS SESSIONS
      // ========================================

      await Session.updateMany(
        {
          userId: user._id,

          isRevoked: false,
        },

        {
          $set: {
            isRevoked: true,

            revokedAt: now,

            revokedReason: "Email verified. Fresh login required.",
          },
        },

        {
          session: databaseSession,
        },
      );

      return {
        email: user.email,

        firstName: user.firstName,
      };
    });

    // ========================================
    // SEND WELCOME EMAIL
    // ========================================

    // Send only after the transaction
    // has successfully committed.

    if (verifiedUser) {
      const loginUrl = new URL("/login", env.CLIENT_URL).toString();

      try {
        const result = await sendWelcomeEmail(verifiedUser.email, {
          firstName: verifiedUser.firstName,

          dashboardUrl: loginUrl,
        });

        console.log("Welcome email sent successfully");

        if (
          env.NODE_ENV === "development" &&
          env.EMAIL_MODE === "ethereal" &&
          result.previewUrl
        ) {
          console.log("Welcome email preview:", result.previewUrl);
        }
      } catch (error: unknown) {
        // Verification has already committed. Email failure should be visible
        // in server logs without making the user verify the same link again.
        console.error(
          "Welcome email delivery failed:",

          error instanceof Error ? error.name : "Unknown error",
        );
      }
    }
  } finally {
    await databaseSession.endSession();
  }
};
