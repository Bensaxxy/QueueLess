
import sharp from "sharp";

import type {
  UploadApiResponse,
} from "cloudinary";

import { cloudinary } from "../../config/cloudinary";

import { ApiError } from "../../utils/api-error";

import {
  BRANDING_CONFIG,
  BRANDING_MESSAGES,
} from "../businesses/branding/branding.constants";

export interface StoredImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export const optimizeBusinessLogo = async (
  buffer: Buffer
): Promise<Buffer> => {
  try {
    const image = sharp(buffer, {
      limitInputPixels:
        BRANDING_CONFIG.MAX_INPUT_PIXELS,

      failOn: "error",
    });

    const metadata = await image.metadata();

    const allowedFormats: readonly string[] =
      BRANDING_CONFIG.ALLOWED_IMAGE_FORMATS;

    if (
      !metadata.format ||
      !allowedFormats.includes(metadata.format) ||
      !metadata.width ||
      !metadata.height ||
      (metadata.pages ?? 1) > 1
    ) {
      throw new Error("Unsupported image");
    }

    return await image
      .rotate()
      .resize({
        width: BRANDING_CONFIG.LOGO_WIDTH,
        height: BRANDING_CONFIG.LOGO_HEIGHT,
        fit: "contain",
        background: {
          r: 0,
          g: 0,
          b: 0,
          alpha: 0,
        },
      })
      .webp({
        quality: BRANDING_CONFIG.IMAGE_QUALITY,
      })
      .toBuffer();
  } catch {
    throw new ApiError(
      400,
      BRANDING_MESSAGES.INVALID_IMAGE
    );
  }
};

export const uploadImage = async (
  buffer: Buffer,
  folder: string,
  publicId: string
): Promise<StoredImage> => {
  const result =
    await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        const stream =
          cloudinary.uploader.upload_stream(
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
                reject(
                  error ??
                    new Error("Image upload failed")
                );

                return;
              }

              resolve(response);
            }
          );

        stream.on("error", reject);

        stream.end(buffer);
      }
    );

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
};

export const deleteImage = async (
  publicId: string
): Promise<void> => {
  const result =
    await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",
        invalidate: true,
      }
    );

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      "Cloudinary image deletion failed."
    );
  }
};
