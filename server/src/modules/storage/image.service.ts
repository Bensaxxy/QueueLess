import sharp from "sharp";

import type { UploadApiResponse } from "cloudinary";

import { cloudinary } from "../../config/cloudinary";

import { ApiError } from "../../utils/api-error";

import {
  BRANDING_CONFIG,
  BRANDING_MESSAGES,
} from "../businesses/branding/branding.constants";

import {
  AVATAR_CONFIG,
  AVATAR_MESSAGES,
} from "../account/avatar/avatar.constants";

export interface StoredImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

interface ImageOptimizationOptions {
  width: number;

  height: number;

  quality: number;

  maxInputPixels: number;

  allowedFormats: readonly string[];

  fit: "contain" | "cover";

  invalidImageMessage: string;
}

export const optimizeImage = async (
  buffer: Buffer,
  options: ImageOptimizationOptions,
): Promise<Buffer> => {
  try {
    const image = sharp(buffer, {
      limitInputPixels: options.maxInputPixels,

      failOn: "error",
    });

    const metadata = await image.metadata();

    if (
      !metadata.format ||
      !options.allowedFormats.includes(metadata.format) ||
      !metadata.width ||
      !metadata.height ||
      (metadata.pages ?? 1) > 1
    ) {
      throw new Error("Unsupported image");
    }

    return await image
      .rotate()
      .resize({
        width: options.width,

        height: options.height,

        fit: options.fit,

        position: "centre",

        background: {
          r: 0,
          g: 0,
          b: 0,
          alpha: 0,
        },
      })
      .webp({
        quality: options.quality,
      })
      .toBuffer();
  } catch {
    throw new ApiError(400, options.invalidImageMessage);
  }
};

export const optimizeBusinessLogo = (buffer: Buffer): Promise<Buffer> => {
  return optimizeImage(buffer, {
    width: BRANDING_CONFIG.LOGO_WIDTH,

    height: BRANDING_CONFIG.LOGO_HEIGHT,

    quality: BRANDING_CONFIG.IMAGE_QUALITY,

    maxInputPixels: BRANDING_CONFIG.MAX_INPUT_PIXELS,

    allowedFormats: BRANDING_CONFIG.ALLOWED_IMAGE_FORMATS,

    fit: "contain",

    invalidImageMessage: BRANDING_MESSAGES.INVALID_IMAGE,
  });
};

export const optimizeAccountAvatar = (buffer: Buffer): Promise<Buffer> => {
  return optimizeImage(buffer, {
    width: AVATAR_CONFIG.WIDTH,

    height: AVATAR_CONFIG.HEIGHT,

    quality: AVATAR_CONFIG.QUALITY,

    maxInputPixels: AVATAR_CONFIG.MAX_INPUT_PIXELS,

    allowedFormats: AVATAR_CONFIG.ALLOWED_IMAGE_FORMATS,

    fit: "cover",

    invalidImageMessage: AVATAR_MESSAGES.INVALID_IMAGE,
  });
};

export const uploadImage = async (
  buffer: Buffer,
  folder: string,
  publicId: string,
): Promise<StoredImage> => {
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,

        public_id: publicId,

        resource_type: "image",

        format: "webp",

        overwrite: false,

        timeout: 30_000,
      },
      (error, response) => {
        if (error || !response) {
          reject(error ?? new Error("Image upload failed"));

          return;
        }

        resolve(response);
      },
    );

    stream.on("error", reject);

    stream.end(buffer);
  });

  return {
    url: result.secure_url,

    publicId: result.public_id,

    width: result.width,

    height: result.height,

    format: result.format,

    bytes: result.bytes,
  };
};

export const deleteImage = async (publicId: string): Promise<void> => {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",

    invalidate: true,
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error("Cloudinary image deletion failed.");
  }
};
