
import { randomUUID } from "node:crypto";

import {
  Business,
  type BusinessDocument,
} from "../business.model";

import {
  getMyBusiness,
} from "../business.service";

import type {
  BusinessResponse,
} from "../business.types";

import { ApiError } from "../../../utils/api-error";

import {
  optimizeBusinessLogo,
  uploadImage,
  deleteImage,
} from "../../storage/image.service";

import {
  BRANDING_CONFIG,
  BRANDING_MESSAGES,
} from "./branding.constants";

const getOwnedBusiness = async (
  ownerId: string
): Promise<BusinessDocument> => {
  const business = await Business.findOne({
    ownerId,
  }).select("+logoPublicId");

  if (!business) {
    throw new ApiError(
      404,
      "You have not set up a business yet.",
      [],
      "BUSINESS_NOT_FOUND"
    );
  }

  if (!business.isActive) {
    throw new ApiError(
      403,
      "Your business is currently inactive.",
      [],
      "BUSINESS_INACTIVE"
    );
  }

  return business;
};

const cleanupImage = async (
  publicId?: string
): Promise<void> => {
  if (!publicId) {
    return;
  }

  try {
    await deleteImage(publicId);
  } catch {
    console.error(
      "Business logo cleanup failed:",
      publicId
    );
  }
};

export const updateBusinessLogo = async (
  ownerId: string,
  file: Express.Multer.File
): Promise<BusinessResponse> => {
  const business =
    await getOwnedBusiness(ownerId);

  const previousPublicId =
    business.logoPublicId;

  const optimizedImage =
    await optimizeBusinessLogo(file.buffer);

  let uploadedImage;

  try {
    uploadedImage = await uploadImage(
      optimizedImage,

      BRANDING_CONFIG.CLOUDINARY_FOLDER,

      `${business._id.toString()}-${randomUUID()}`
    );
  } catch (error) {
    const providerStatus =
      typeof error === "object" &&
      error !== null &&
      "http_code" in error &&
      typeof error.http_code === "number"
        ? error.http_code
        : undefined;

    console.error("Business logo upload provider request failed.", {
      errorType:
        error instanceof Error
          ? error.name
          : "UnknownError",
      providerStatus,
    });

    throw new ApiError(
      503,
      BRANDING_MESSAGES.UPLOAD_FAILED
    );
  }

  const updatedBusiness =
    await Business.findOneAndUpdate(
      {
        _id: business._id,
        ownerId,
        isActive: true,
        logoPublicId:
          previousPublicId ?? null,
      },
      {
        $set: {
          logoUrl: uploadedImage.url,
          logoPublicId:
            uploadedImage.publicId,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!updatedBusiness) {
    await cleanupImage(
      uploadedImage.publicId
    );

    throw new ApiError(
      409,
      BRANDING_MESSAGES.UPDATE_CONFLICT
    );
  }

  await cleanupImage(previousPublicId);

  return getMyBusiness(ownerId);
};

export const removeBusinessLogo = async (
  ownerId: string
): Promise<BusinessResponse> => {
  const business =
    await getOwnedBusiness(ownerId);

  if (!business.logoUrl) {
    return getMyBusiness(ownerId);
  }

  const previousPublicId =
    business.logoPublicId;

  const updatedBusiness =
    await Business.findOneAndUpdate(
      {
        _id: business._id,
        ownerId,
        isActive: true,
        logoPublicId:
          previousPublicId ?? null,
        logoUrl: business.logoUrl,
      },
      {
        $unset: {
          logoUrl: 1,
          logoPublicId: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!updatedBusiness) {
    throw new ApiError(
      409,
      BRANDING_MESSAGES.UPDATE_CONFLICT
    );
  }

  await cleanupImage(previousPublicId);

  return getMyBusiness(ownerId);
};
