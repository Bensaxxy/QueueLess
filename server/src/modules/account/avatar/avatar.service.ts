
import { randomUUID } from "node:crypto";

import { User } from "../../users/user.model";

import { ApiError } from "../../../utils/api-error";

import {
  getAccountProfile,
} from "../account.service";

import {
  optimizeAccountAvatar,
  uploadImage,
  deleteImage,
} from "../../storage/image.service";

import {
  AVATAR_CONFIG,
  AVATAR_MESSAGES,
} from "./avatar.constants";

const getEligibleUser = async (
  userId: string
) => {
  const user = await User.findById(
    userId
  ).select("+avatarPublicId");

  if (!user) {
    throw new ApiError(
      404,
      "Account could not be found."
    );
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      "Your account is currently inactive."
    );
  }

  if (!user.isEmailVerified) {
    throw new ApiError(
      403,
      "Please verify your email address.",
      [],
      "EMAIL_NOT_VERIFIED"
    );
  }

  return user;
};

const cleanupAvatar = async (
  publicId?: string
): Promise<void> => {
  if (!publicId) {
    return;
  }

  try {
    await deleteImage(publicId);
  } catch {
    console.error(
      "Account avatar cleanup failed:",
      publicId
    );
  }
};

export const updateAccountAvatar = async (
  userId: string,
  file: Express.Multer.File
) => {
  const user =
    await getEligibleUser(userId);

  const previousPublicId =
    user.avatarPublicId;

  const optimizedImage =
    await optimizeAccountAvatar(
      file.buffer
    );

  let uploadedImage;

  try {
    uploadedImage = await uploadImage(
      optimizedImage,

      AVATAR_CONFIG.CLOUDINARY_FOLDER,

      `${user._id.toString()}-${randomUUID()}`
    );
  } catch {
    throw new ApiError(
      503,
      AVATAR_MESSAGES.UPLOAD_FAILED
    );
  }

  let updatedUser;

  try {
    updatedUser =
      await User.findOneAndUpdate(
        {
          _id: userId,

          isActive: true,

          isEmailVerified: true,

          avatarPublicId:
            previousPublicId ?? null,

          avatarUrl:
            user.avatarUrl ?? null,
        },
        {
          $set: {
            avatarUrl: uploadedImage.url,

            avatarPublicId:
              uploadedImage.publicId,
          },
        },
        {
          returnDocument: "after",

          runValidators: true,
        }
      );
  } catch (error) {
    // A database error may have occurred after
    // the update was committed. Do not delete
    // an image that might now be referenced.
    console.error(
      "Avatar database update failed. Reconciliation required:",
      uploadedImage.publicId
    );

    throw error;
  }

  if (!updatedUser) {
    await cleanupAvatar(
      uploadedImage.publicId
    );

    throw new ApiError(
      409,
      AVATAR_MESSAGES.UPDATE_CONFLICT
    );
  }

  await cleanupAvatar(previousPublicId);

  return getAccountProfile(userId);
};

export const removeAccountAvatar = async (
  userId: string
) => {
  const user =
    await getEligibleUser(userId);

  if (
    !user.avatarUrl &&
    !user.avatarPublicId
  ) {
    return getAccountProfile(userId);
  }

  const previousPublicId =
    user.avatarPublicId;

  const updatedUser =
    await User.findOneAndUpdate(
      {
        _id: userId,

        isActive: true,

        isEmailVerified: true,

        avatarPublicId:
          previousPublicId ?? null,

        avatarUrl:
          user.avatarUrl ?? null,
      },
      {
        $unset: {
          avatarUrl: 1,

          avatarPublicId: 1,
        },
      },
      {
        returnDocument: "after",

        runValidators: true,
      }
    );

  if (!updatedUser) {
    throw new ApiError(
      409,
      AVATAR_MESSAGES.UPDATE_CONFLICT
    );
  }

  await cleanupAvatar(previousPublicId);

  return getAccountProfile(userId);
};
