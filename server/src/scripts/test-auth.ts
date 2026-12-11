import assert from "node:assert/strict";
import { Types } from "mongoose";

import { hashPassword, comparePassword } from "../utils/password";

import {
  generateAuthTokens,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/token";

import { UserRole } from "../types/enums";

const testAuthentication = async (): Promise<void> => {
  console.log("\nTesting authentication utilities...\n");

  // ========================================
  // PASSWORD HASHING
  // ========================================

  const password = "QueueLessTestPassword123!";

  const passwordHash = await hashPassword(password);

  assert.notEqual(passwordHash, password);

  console.log("PASS: Password hashing");

  const isPasswordValid = await comparePassword(password, passwordHash);

  assert.equal(isPasswordValid, true);

  console.log("PASS: Password verification");

  const isWrongPasswordValid = await comparePassword(
    "IncorrectPassword",
    passwordHash,
  );

  assert.equal(isWrongPasswordValid, false);

  console.log("PASS: Invalid password rejection");

  // ========================================
  // TOKEN GENERATION
  // ========================================

  const userId = new Types.ObjectId().toString();

  const sessionId = new Types.ObjectId().toString();

  const tokens = generateAuthTokens(userId, sessionId, UserRole.BUSINESS_OWNER);

  assert.ok(tokens.accessToken);
  assert.ok(tokens.refreshToken);

  assert.notEqual(tokens.accessToken, tokens.refreshToken);

  console.log("PASS: Token generation");

  // ========================================
  // ACCESS TOKEN VERIFICATION
  // ========================================

  const accessPayload = verifyAccessToken(tokens.accessToken);

  assert.equal(accessPayload.sub, userId);
  assert.equal(accessPayload.sessionId, sessionId);
  assert.equal(accessPayload.role, UserRole.BUSINESS_OWNER);

  console.log("PASS: Access token verification");

  // ========================================
  // REFRESH TOKEN VERIFICATION
  // ========================================

  const refreshPayload = verifyRefreshToken(tokens.refreshToken);

  assert.equal(refreshPayload.sub, userId);
  assert.equal(refreshPayload.sessionId, sessionId);

  console.log("PASS: Refresh token verification");

  // ========================================
  // TOKEN TYPE VALIDATION
  // ========================================

  assert.throws(() => {
    verifyAccessToken(tokens.refreshToken);
  });

  assert.throws(() => {
    verifyRefreshToken(tokens.accessToken);
  });

  console.log("PASS: Token type validation");

  // ========================================
  // INVALID TOKEN REJECTION
  // ========================================

  assert.throws(() => {
    verifyAccessToken("invalid-token");
  });

  assert.throws(() => {
    verifyRefreshToken("invalid-token");
  });

  console.log("PASS: Invalid token rejection");

  // ========================================
  // TOKEN HASHING
  // ========================================

  const tokenHash = hashToken(tokens.refreshToken);

  assert.notEqual(tokenHash, tokens.refreshToken);

  assert.equal(tokenHash, hashToken(tokens.refreshToken));

  assert.equal(tokenHash.length, 64);

  console.log("PASS: Refresh token hashing");

  // ========================================
  // REFRESH TOKEN UNIQUENESS
  // ========================================

  const newTokens = generateAuthTokens(
    userId,
    sessionId,
    UserRole.BUSINESS_OWNER,
  );

  assert.notEqual(newTokens.refreshToken, tokens.refreshToken);

  console.log("PASS: Refresh token uniqueness");

  console.log("\nAll authentication utility tests passed!\n");
};

testAuthentication().catch((error) => {
  console.error("Authentication utility test failed:", error);

  process.exitCode = 1;
});
