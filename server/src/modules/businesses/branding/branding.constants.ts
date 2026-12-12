export const BRANDING_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024,

  MAX_INPUT_PIXELS: 25_000_000,

  LOGO_WIDTH: 512,

  LOGO_HEIGHT: 512,

  IMAGE_QUALITY: 85,

  CLOUDINARY_FOLDER: "queueless/businesses/logos",

  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"],

  ALLOWED_IMAGE_FORMATS: ["jpeg", "png", "webp"],
} as const;

export const BRANDING_MESSAGES = {
  LOGO_UPLOADED: "Business logo uploaded successfully.",

  LOGO_REMOVED: "Business logo removed successfully.",

  FILE_REQUIRED: "Please select an image to upload.",

  INVALID_FILE_TYPE: "Only JPG, PNG and WebP images are supported.",

  FILE_TOO_LARGE: "The image must not exceed 5 MB.",

  INVALID_IMAGE: "The selected file is not a valid image.",

  UPLOAD_FAILED: "Unable to upload your business logo. Please try again.",

  UPDATE_CONFLICT:
    "Your business logo was recently changed. Please refresh and try again.",
} as const;
