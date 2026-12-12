
import type {
  Request,
  Response,
} from "express";

import { ApiError } from "../../../utils/api-error";

import { ApiResponse } from "../../../utils/api-response";

import {
  updateAccountAvatar,
  removeAccountAvatar,
} from "./avatar.service";

import {
  AVATAR_MESSAGES,
} from "./avatar.constants";

const getUserId = (
  req: Request
): string => {
  if (!req.user?.userId) {
    throw new ApiError(
      401,
      "Authentication required."
    );
  }

  return req.user.userId;
};

export const uploadAvatarController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = getUserId(req);

  if (!req.file) {
    throw new ApiError(
      400,
      AVATAR_MESSAGES.FILE_REQUIRED
    );
  }

  const user =
    await updateAccountAvatar(
      userId,
      req.file
    );

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  res.status(200).json(
    new ApiResponse(
      200,
      AVATAR_MESSAGES.UPLOADED,
      { user }
    )
  );
};

export const removeAvatarController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const userId = getUserId(req);

  const user =
    await removeAccountAvatar(userId);

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  res.status(200).json(
    new ApiResponse(
      200,
      AVATAR_MESSAGES.REMOVED,
      { user }
    )
  );
};
