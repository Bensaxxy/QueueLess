
export const BUSINESS_CATEGORIES = [
  "BARBERSHOP",
  "SALON",
  "HEALTHCARE",
  "RESTAURANT",
  "RETAIL",
  "BANKING",
  "GOVERNMENT",
  "AUTOMOTIVE",
  "EDUCATION",
  "OTHER",
] as const;

export type BusinessCategory =
  (typeof BUSINESS_CATEGORIES)[number];

export interface BusinessProfile {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: BusinessCategory;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  logoUrl: string | null;
  timezone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBusinessSettingsPayload {
  name: string;
  category: BusinessCategory;
  description: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  timezone: string;
}

export type SettingsTab =
  | "business"
  | "branding"
  | "account"
  | "notifications"
  | "appearance";
