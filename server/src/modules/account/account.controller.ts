import type { Request, Response } from "express";

import { ApiError } from "../../utils/api-error";

import { ApiResponse } from "../../utils/api-response";

import { getAccountProfile, updateAccountProfile } from "./account.service";

import { ACCOUNT_MESSAGES } from "./account.constants";

import type { UpdateAccountProfileInput } from "./account.validation";

const getUserId = (req: Request): string => {
  if (!req.user?.userId) {
    throw new ApiError(401, "Authentication required.");
  }

  return req.user.userId;
};

export const getAccountProfileController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(req);

  const user = await getAccountProfile(userId);

  res.setHeader("Cache-Control", "no-store");

  res
    .status(200)
    .json(new ApiResponse(200, ACCOUNT_MESSAGES.PROFILE_FETCHED, { user }));
};

export const updateAccountProfileController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const userId = getUserId(req);

  const input = req.body as UpdateAccountProfileInput;

  const user = await updateAccountProfile(userId, input);

  res.setHeader("Cache-Control", "no-store");

  res
    .status(200)
    .json(new ApiResponse(200, ACCOUNT_MESSAGES.PROFILE_UPDATED, { user }));
};
