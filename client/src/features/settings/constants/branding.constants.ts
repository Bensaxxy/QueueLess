export const BRANDING_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024,

  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"],

  ACCEPTED_FILES: "image/jpeg,image/png,image/webp",

  RECOMMENDED_WIDTH: 512,

  RECOMMENDED_HEIGHT: 512,
} as const;

export const validateLogoFile = (file: File): string | null => {
  const allowedTypes: readonly string[] = BRANDING_CONFIG.ALLOWED_MIME_TYPES;

  if (!allowedTypes.includes(file.type)) {
    return "Please select a JPG, PNG or WebP image.";
  }

  if (file.size > BRANDING_CONFIG.MAX_FILE_SIZE) {
    return "The image must not exceed 5 MB.";
  }

  if (file.size === 0) {
    return "The selected image is empty.";
  }

  return null;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};
