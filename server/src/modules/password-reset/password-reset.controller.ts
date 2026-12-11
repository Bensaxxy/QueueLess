import type { Request, Response } from "express";

import {
  requestPasswordReset,
  resetUserPassword,
} from "./password-reset.service";

import { PASSWORD_RESET_MESSAGES } from "./password-reset.constants";

import type {
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./password-reset.validation";

import { ApiResponse } from "../../utils/api-response";

import { clearAuthCookies } from "../../utils/cookie";

// ========================================
// FORGOT PASSWORD
// ========================================

export const forgotPassword = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  const input = req.body as ForgotPasswordInput;

  await requestPasswordReset(input);

  res.status(200).json(
    new ApiResponse(
      200,

      PASSWORD_RESET_MESSAGES.REQUEST_SUCCESS,

      null,
    ),
  );
};

// ========================================
// RESET PASSWORD
// ========================================

export const resetPassword = async (
  req: Request,

  res: Response,
): Promise<void> => {
  res.setHeader(
    "Cache-Control",

    "no-store",
  );

  const input = req.body as ResetPasswordInput;

  await resetUserPassword(input);

  clearAuthCookies(res);

  res.status(200).json(
    new ApiResponse(
      200,

      PASSWORD_RESET_MESSAGES.RESET_SUCCESS,

      null,
    ),
  );
};
