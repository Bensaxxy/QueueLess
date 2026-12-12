
export const AVATAR_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024,

  MAX_INPUT_PIXELS: 25_000_000,

  WIDTH: 512,

  HEIGHT: 512,

  QUALITY: 85,

  CLOUDINARY_FOLDER: "queueless/users/avatars",

  ALLOWED_MIME_TYPES: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  ALLOWED_IMAGE_FORMATS: [
    "jpeg",
    "png",
    "webp",
  ],
} as const;

export const AVATAR_MESSAGES = {
  UPLOADED:
    "Profile picture updated successfully.",

  REMOVED:
    "Profile picture removed successfully.",

  FILE_REQUIRED:
    "Please select a profile picture.",

  INVALID_FILE_TYPE:
    "Only JPG, PNG and WebP images are supported.",

  FILE_TOO_LARGE:
    "Your profile picture must not exceed 5 MB.",

  INVALID_IMAGE:
    "The selected file is not a valid image.",

  UPLOAD_FAILED:
    "Unable to upload your profile picture. Please try again.",

  UPDATE_CONFLICT:
    "Your profile picture was recently changed. Please refresh and try again.",
} as const;
