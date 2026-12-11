
import mongoose from "mongoose";

import { env } from "../../config/env";

import { User } from "../users/user.model";

import { EmailVerification } from "./email-verification.model";

import {
  sendVerificationEmail,
} from "../email/email.service";

import {
  generateSecureToken,
  hashSecureToken,
} from "../../utils/secure-token";

import { ApiError } from "../../utils/api-error";

import {
  EMAIL_VERIFICATION_CONFIG,
  EMAIL_VERIFICATION_MESSAGES,
} from "./email-verification.constants";

import type {
  VerifyEmailInput,
} from "./email-verification.validation";

interface VerificationRequestResult {
  alreadyVerified: boolean;

  message: string;
}

// ========================================
// REQUEST VERIFICATION EMAIL
// ========================================

export const requestEmailVerification =
  async (
    userId: string
  ): Promise<VerificationRequestResult> => {
    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(
        404,

        "User account not found"
      );
    }

    if (!user.isActive) {
      throw new ApiError(
        403,

        "Your account has been disabled"
      );
    }

    // Do not send another email if the
    // account has already been verified.

    if (user.isEmailVerified) {
      return {
        alreadyVerified: true,

        message:
          EMAIL_VERIFICATION_MESSAGES
            .ALREADY_VERIFIED,
      };
    }

    const now = new Date();

    const cooldownThreshold = new Date(
      now.getTime() -
        EMAIL_VERIFICATION_CONFIG
          .RESEND_COOLDOWN_SECONDS *
          1000
    );

    const {
      token,
      tokenHash,
    } = generateSecureToken(
      EMAIL_VERIFICATION_CONFIG.TOKEN_BYTES
    );

    const expiresAt = new Date(
      now.getTime() +
        EMAIL_VERIFICATION_CONFIG
          .EXPIRES_IN_HOURS *
          60 *
          60 *
          1000
    );

    // Atomically replace the existing token
    // only when the cooldown has passed.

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
        }
      );
    } catch (error) {
      // If a record already exists but does
      // not satisfy the cooldown condition,
      // the upsert hits the unique userId index.

      if (
        error instanceof
          mongoose.mongo.MongoServerError &&
        error.code === 11000 &&
        error.keyPattern?.userId
      ) {
        throw new ApiError(
          429,

          EMAIL_VERIFICATION_MESSAGES
            .RESEND_COOLDOWN
        );
      }

      throw error;
    }

    // Generate the frontend verification URL.

    const verificationUrl = new URL(
      "/verify-email",

      env.CLIENT_URL
    );

    verificationUrl.hash =
      new URLSearchParams({
        token,
      }).toString();

    // Send the verification email.

    try {
      const result =
        await sendVerificationEmail(
          user.email,

          {
            firstName: user.firstName,

            verificationUrl:
              verificationUrl.toString(),

            expiresInHours:
              EMAIL_VERIFICATION_CONFIG
                .EXPIRES_IN_HOURS,
          }
        );

      // Only log test email previews
      // in local development.

      if (
        env.NODE_ENV === "development" &&
        env.EMAIL_MODE === "ethereal" &&
        result.previewUrl
      ) {
        console.log(
          "Email verification preview:",

          result.previewUrl
        );
      }
    } catch {
      // Remove only the token associated
      // with this failed delivery attempt.

      await EmailVerification.deleteOne({
        userId: user._id,

        tokenHash,

        usedAt: null,
      });

      console.error(
        "Verification email delivery failed"
      );

      throw new ApiError(
        503,

        EMAIL_VERIFICATION_MESSAGES
          .DELIVERY_FAILED
      );
    }

    return {
      alreadyVerified: false,

      message:
        EMAIL_VERIFICATION_MESSAGES
          .EMAIL_SENT,
    };
  };

// ========================================
// VERIFY EMAIL ADDRESS
// ========================================

export const verifyUserEmail = async (
  input: VerifyEmailInput
): Promise<void> => {
  const tokenHash = hashSecureToken(
    input.token
  );

  const databaseSession =
    await mongoose.startSession();

  try {
    await databaseSession.withTransaction(
      async () => {
        const now = new Date();

        // Atomically consume the token.

        const verificationRecord =
          await EmailVerification.findOneAndUpdate(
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
            }
          );

        if (!verificationRecord) {
          throw new ApiError(
            400,

            EMAIL_VERIFICATION_MESSAGES
              .INVALID_TOKEN
          );
        }

        // Verify that the email address still
        // belongs to the original account.

        const user =
          await User.findOneAndUpdate(
            {
              _id: verificationRecord.userId,

              email: verificationRecord.email,

              isActive: true,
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
            }
          );

        if (!user) {
          throw new ApiError(
            400,

            EMAIL_VERIFICATION_MESSAGES
              .INVALID_TOKEN
          );
        }
      }
    );
  } finally {
    await databaseSession.endSession();
  }
};
