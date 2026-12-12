
import multer from "multer";

import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ApiError } from "../utils/api-error";

import {
  BRANDING_CONFIG,
  BRANDING_MESSAGES,
} from "../modules/businesses/branding/branding.constants";

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: BRANDING_CONFIG.MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },

  fileFilter: (_req, file, callback) => {
    const allowedTypes: readonly string[] =
      BRANDING_CONFIG.ALLOWED_MIME_TYPES;

    if (!allowedTypes.includes(file.mimetype)) {
      callback(
        new ApiError(
          400,
          BRANDING_MESSAGES.INVALID_FILE_TYPE
        )
      );

      return;
    }

    callback(null, true);
  },
});

export const uploadBusinessLogo = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  upload.single("logo")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(
          new ApiError(
            413,
            BRANDING_MESSAGES.FILE_TOO_LARGE
          )
        );

        return;
      }

      next(
        new ApiError(
          400,
          "Invalid image upload request."
        )
      );

      return;
    }

    next(error);
  });
};
