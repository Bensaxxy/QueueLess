import type { Request, Response } from "express";

import { env } from "../../../config/env";

import { ApiError } from "../../../utils/api-error";

import { ApiResponse } from "../../../utils/api-response";

import { clearAuthCookies } from "../../../utils/cookie";

import { sendPasswordChangedEmail } from "../../email/email.service";

import { changeAccountPassword } from "./password.service";

import { PASSWORD_MESSAGES } from "./password.constants";

import type { ChangePasswordInput } from "./password.validation";

export const changePasswordController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.user?.userId || !req.user.sessionId) {
    throw new ApiError(401, "Authentication required.");
  }

  const input = req.body as ChangePasswordInput;

  const result = await changeAccountPassword(
    req.user.userId,
    req.user.sessionId,
    input,
  );

  clearAuthCookies(res);

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json(
    new ApiResponse(200, PASSWORD_MESSAGES.UPDATED, {
      requiresLogin: true,

      revokedSessionCount: result.revokedSessionCount,
    }),
  );

  void sendPasswordChangedEmail(result.email, {
    firstName: result.firstName,

    changedAt: result.changedAt,

    loginUrl: new URL("/login", env.CLIENT_URL).toString(),

    resetPasswordUrl: new URL("/forgot-password", env.CLIENT_URL).toString(),
  })
    .then((emailResult) => {
      console.log("Password change notification accepted by email transport.");

      if (
        env.NODE_ENV === "development" &&
        env.EMAIL_MODE === "ethereal" &&
        emailResult.previewUrl
      ) {
        console.log("Password change email preview:", emailResult.previewUrl);
      }
    })
    .catch((error: unknown) => {
      console.error(
        "Password change notification failed:",
        error instanceof Error ? error.name : "Unknown error",
      );
    });
};
