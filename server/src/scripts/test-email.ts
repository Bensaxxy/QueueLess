import assert from "node:assert/strict";

import { env } from "../config/env";

import { verifyEmailConnection } from "../modules/email/email.config";

import {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../modules/email/email.service";

import type { SendEmailResult } from "../modules/email/email.types";

const printEmailResult = (
  title: string,

  result: SendEmailResult,
): void => {
  assert.ok(result.messageId);

  assert.ok(result.accepted.length > 0);

  assert.equal(result.rejected.length, 0);

  assert.ok(result.previewUrl);

  console.log(`\n[PASS] ${title}`);

  console.log("Message ID:", result.messageId);

  console.log("Accepted:", result.accepted.join(", "));

  console.log("Preview URL:", result.previewUrl);
};

const runEmailTests = async (): Promise<void> => {
  console.log("\n========================================");

  console.log("QueueLess Email Service Tests");

  console.log("========================================\n");

  // Prevent accidental real email delivery.

  if (env.NODE_ENV === "production" || env.EMAIL_MODE !== "ethereal") {
    throw new Error(
      "Email tests must run in Ethereal mode " + "outside production",
    );
  }

  const testEmail = "john@example.com";

  const firstName = "John";

  // ====================================
  // TEST 1: SMTP CONNECTION
  // ====================================

  const connectionVerified = await verifyEmailConnection();

  assert.equal(connectionVerified, true);

  console.log("[PASS] Email connection verified");

  // ====================================
  // TEST 2: WELCOME EMAIL
  // ====================================

  const dashboardUrl = new URL(
    "/welcome",

    env.CLIENT_URL,
  ).toString();

  const welcomeResult = await sendWelcomeEmail(
    testEmail,

    {
      firstName,

      dashboardUrl,
    },
  );

  printEmailResult(
    "Welcome email accepted",

    welcomeResult,
  );

  // ====================================
  // TEST 3: PASSWORD RESET EMAIL
  // ====================================

  const resetUrl = new URL(
    "/reset-password",

    env.CLIENT_URL,
  );

  resetUrl.searchParams.set(
    "token",

    "demo-reset-token",
  );

  const resetResult = await sendPasswordResetEmail(
    testEmail,

    {
      firstName,

      resetUrl: resetUrl.toString(),

      expiresInMinutes: 15,
    },
  );

  printEmailResult(
    "Password reset email accepted",

    resetResult,
  );

  // ====================================
  // TEST 4: VERIFICATION EMAIL
  // ====================================

  const verificationUrl = new URL(
    "/verify-email",

    env.CLIENT_URL,
  );

  verificationUrl.searchParams.set(
    "token",

    "demo-verification-token",
  );

  const verificationResult = await sendVerificationEmail(
    testEmail,

    {
      firstName,

      verificationUrl: verificationUrl.toString(),

      expiresInHours: 24,
    },
  );

  printEmailResult(
    "Verification email accepted",

    verificationResult,
  );

  console.log("\n========================================");

  console.log("All 4 email tests passed successfully!");

  console.log("========================================\n");
};

runEmailTests().catch((error: unknown) => {
  console.error("\nEmail tests failed:");

  console.error(error);

  process.exitCode = 1;
});
