import type { Request, Response } from "express";
import { registerUser, loginUser } from "./auth.service";
import { setAuthCookies } from "../../utils/cookie";
import { ApiResponse } from "../../utils/api-response";
import type { RegisterInput, LoginInput } from "./auth.validation";
import type { SessionMetadata } from "./auth.types";

const getSessionMetadata = (req: Request): SessionMetadata => {
  return {
    ipAddress: req.ip?.slice(0, 100),

    userAgent: req.get("user-agent")?.slice(0, 1000),
  };
};

// ========================================
// REGISTER
// ========================================

export const register = async (req: Request, res: Response): Promise<void> => {
  const input = req.body as RegisterInput;

  const result = await registerUser(input, getSessionMetadata(req));

  setAuthCookies(res, result.tokens, result.refreshMaxAge);

  res.setHeader("Cache-Control", "no-store");

  res.status(201).json(
    new ApiResponse(201, "Account created successfully", {
      user: result.user,
    }),
  );
};

// ========================================
// LOGIN
// ========================================

export const login = async (req: Request, res: Response): Promise<void> => {
  const input = req.body as LoginInput;

  const result = await loginUser(input, getSessionMetadata(req));

  setAuthCookies(res, result.tokens, result.refreshMaxAge);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json(
    new ApiResponse(200, "Login successful", {
      user: result.user,
    }),
  );
};
