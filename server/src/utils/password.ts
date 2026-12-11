import bcrypt from "bcryptjs";

import { env } from "../config/env";
import { ApiError } from "./api-error";

export const hashPassword = async (password: string): Promise<string> => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new ApiError(400, "Password must not exceed 72 UTF-8 bytes");
  }

  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
};

export const comparePassword = async (
  password: string,
  passwordHash: string,
): Promise<boolean> => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
};
