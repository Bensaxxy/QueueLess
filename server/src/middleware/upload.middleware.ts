import multer from "multer";

import type { Request, Response, NextFunction } from "express";

import { ApiError } from "../utils/api-error";

import {
  BRANDING_CONFIG,
  BRANDING_MESSAGES,
} from "../modules/businesses/branding/branding.constants";

import {
  AVATAR_CONFIG,
  AVATAR_MESSAGES,
} from "../modules/account/avatar/avatar.constants";

interface ImageUploadOptions {
  fieldName: string;

  maxFileSize: number;

  allowedMimeTypes: readonly string[];

  invalidFileTypeMessage: string;

  fileTooLargeMessage: string;
}

const createImageUpload = (options: ImageUploadOptions) => {
  const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
      fileSize: options.maxFileSize,
      files: 1,
      fields: 0,
      parts: 2,
    },

    fileFilter: (_req, file, callback) => {
      if (!options.allowedMimeTypes.includes(file.mimetype)) {
        callback(new ApiError(400, options.invalidFileTypeMessage));

        return;
      }

      callback(null, true);
    },
  });

  return (req: Request, res: Response, next: NextFunction): void => {
    upload.single(options.fieldName)(req, res, (error) => {
      if (!error) {
        next();
        return;
      }

      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          next(new ApiError(413, options.fileTooLargeMessage));

          return;
        }

        next(new ApiError(400, "Invalid image upload request."));

        return;
      }

      next(error);
    });
  };
};

export const uploadBusinessLogo = createImageUpload({
  fieldName: "logo",

  maxFileSize: BRANDING_CONFIG.MAX_FILE_SIZE,

  allowedMimeTypes: BRANDING_CONFIG.ALLOWED_MIME_TYPES,

  invalidFileTypeMessage: BRANDING_MESSAGES.INVALID_FILE_TYPE,

  fileTooLargeMessage: BRANDING_MESSAGES.FILE_TOO_LARGE,
});

export const uploadAccountAvatar = createImageUpload({
  fieldName: "avatar",

  maxFileSize: AVATAR_CONFIG.MAX_FILE_SIZE,

  allowedMimeTypes: AVATAR_CONFIG.ALLOWED_MIME_TYPES,

  invalidFileTypeMessage: AVATAR_MESSAGES.INVALID_FILE_TYPE,

  fileTooLargeMessage: AVATAR_MESSAGES.FILE_TOO_LARGE,
});
