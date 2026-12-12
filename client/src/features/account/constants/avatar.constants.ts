
export const AVATAR_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024,

  ACCEPTED_FILES:
    "image/jpeg,image/png,image/webp",

  ALLOWED_MIME_TYPES: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  RECOMMENDED_WIDTH: 512,

  RECOMMENDED_HEIGHT: 512,
} as const;

export const validateAvatarFile = (
  file: File
): string | null => {
  const allowedTypes: readonly string[] =
    AVATAR_CONFIG.ALLOWED_MIME_TYPES;

  if (
    !allowedTypes.includes(file.type)
  ) {
    return "Please select a JPG, PNG or WebP image.";
  }

  if (file.size === 0) {
    return "The selected image is empty.";
  }

  if (
    file.size >
    AVATAR_CONFIG.MAX_FILE_SIZE
  ) {
    return "Your profile picture must not exceed 5 MB.";
  }

  return null;
};

export const formatAvatarFileSize = (
  bytes: number
): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes / (1024 * 1024)
  ).toFixed(2)} MB`;
};
