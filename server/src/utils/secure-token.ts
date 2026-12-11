import { randomBytes, createHash } from "node:crypto";

export interface SecureToken {
  token: string;

  tokenHash: string;
}

// ========================================
// HASH TOKEN
// ========================================

export const hashSecureToken = (token: string): string => {
  return createHash("sha256").update(token, "utf8").digest("hex");
};

// ========================================
// GENERATE SECURE TOKEN
// ========================================

export const generateSecureToken = (bytes: number = 32): SecureToken => {
  if (!Number.isSafeInteger(bytes) || bytes < 32 || bytes > 128) {
    throw new Error("Token size must be between 32 and 128 bytes");
  }

  const token = randomBytes(bytes).toString("hex");

  const tokenHash = hashSecureToken(token);

  return {
    token,

    tokenHash,
  };
};
