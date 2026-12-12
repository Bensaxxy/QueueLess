
import type {
  Request,
  Response,
} from "express";

import { ApiError } from "../../../utils/api-error";

import { ApiResponse } from "../../../utils/api-response";

import {
  updateBusinessLogo,
  removeBusinessLogo,
} from "./branding.service";

import {
  BRANDING_MESSAGES,
} from "./branding.constants";

const getOwnerId = (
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

export const uploadLogoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const ownerId = getOwnerId(req);

  if (!req.file) {
    throw new ApiError(
      400,
      BRANDING_MESSAGES.FILE_REQUIRED
    );
  }

  const business = await updateBusinessLogo(
    ownerId,
    req.file
  );

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  res.status(200).json(
    new ApiResponse(
      200,
      BRANDING_MESSAGES.LOGO_UPLOADED,
      { business }
    )
  );
};

export const removeLogoController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const ownerId = getOwnerId(req);

  const business =
    await removeBusinessLogo(ownerId);

  res.setHeader(
    "Cache-Control",
    "no-store"
  );

  res.status(200).json(
    new ApiResponse(
      200,
      BRANDING_MESSAGES.LOGO_REMOVED,
      { business }
    )
  );
};
