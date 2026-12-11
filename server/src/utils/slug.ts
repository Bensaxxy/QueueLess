import { randomBytes } from "node:crypto";

export const generateSlug = (
  value: string,

  maxLength = 100,
): string => {
  const slug = value
    .normalize("NFKD")

    .replace(/[\u0300-\u036f]/g, "")

    .toLowerCase()

    .trim()

    .replace(/&/g, " and ")

    .replace(/['’]/g, "")

    .replace(/[^a-z0-9]+/g, "-")

    .replace(/^-+|-+$/g, "")

    .slice(0, maxLength)

    .replace(/-+$/g, "");

  return slug || "business";
};

export const generateSlugSuffix = (): string => {
  return randomBytes(4).toString("hex");
};
